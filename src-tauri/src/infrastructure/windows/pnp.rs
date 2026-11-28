//! Adaptador Windows para enumeración de dispositivos PnP mediante SetupAPI.
//! Utiliza SetupDiGetClassDevsW con DIGCF_ALLCLASSES | DIGCF_PRESENT para enumerar
//! únicamente los dispositivos presentes en el sistema.

#[cfg(target_os = "windows")]
mod win_impl {
    use std::ffi::OsString;
    use std::os::windows::ffi::OsStringExt;

    use windows_sys::Win32::Devices::DeviceAndDriverInstallation::{
        DIGCF_ALLCLASSES, DIGCF_PRESENT, HDEVINFO, SP_DEVINFO_DATA, SPDRP_CLASS,
        SPDRP_COMPATIBLEIDS, SPDRP_DEVICEDESC, SPDRP_FRIENDLYNAME, SPDRP_HARDWAREID,
        SPDRP_LOCATION_INFORMATION, SPDRP_MFG, SetupDiDestroyDeviceInfoList, SetupDiEnumDeviceInfo,
        SetupDiGetClassDevsW, SetupDiGetDeviceInstanceIdW, SetupDiGetDevicePropertyW,
        SetupDiGetDeviceRegistryPropertyW,
    };
    use windows_sys::Win32::Foundation::INVALID_HANDLE_VALUE;

    use super::super::devices::{classify_device, derive_category};
    use crate::domain::hardware::device::{DeviceStatus, HardwareDevice};

    /// Clave de propiedad unificada de dispositivo (DEVPROPKEY de Win32).
    #[repr(C)]
    pub struct DEVPROPKEY {
        pub fmtid: windows_sys::core::GUID,
        pub pid: u32,
    }

    // Propiedades del Modelo Unificado de Controladores de Dispositivos (DEVPKEY)
    // DEVPKEY_Device_DriverVersion = {a8b865dd-2e3d-4094-ad97-e593a70c75d6}, 3
    const DEVPKEY_DEVICE_DRIVERVERSION: DEVPROPKEY = DEVPROPKEY {
        fmtid: windows_sys::core::GUID {
            data1: 0xa8b865dd,
            data2: 0x2e3d,
            data3: 0x4094,
            data4: [0xad, 0x97, 0xe5, 0x93, 0xa7, 0x0c, 0x75, 0xd6],
        },
        pid: 3,
    };

    // DEVPKEY_Device_DriverDate = {a8b865dd-2e3d-4094-ad97-e593a70c75d6}, 2
    const DEVPKEY_DEVICE_DRIVERDATE: DEVPROPKEY = DEVPROPKEY {
        fmtid: windows_sys::core::GUID {
            data1: 0xa8b865dd,
            data2: 0x2e3d,
            data3: 0x4094,
            data4: [0xad, 0x97, 0xe5, 0x93, 0xa7, 0x0c, 0x75, 0xd6],
        },
        pid: 2,
    };

    // DEVPKEY_Device_DriverProvider = {a8b865dd-2e3d-4094-ad97-e593a70c75d6}, 9
    const DEVPKEY_DEVICE_DRIVERPROVIDER: DEVPROPKEY = DEVPROPKEY {
        fmtid: windows_sys::core::GUID {
            data1: 0xa8b865dd,
            data2: 0x2e3d,
            data3: 0x4094,
            data4: [0xad, 0x97, 0xe5, 0x93, 0xa7, 0x0c, 0x75, 0xd6],
        },
        pid: 9,
    };

    // Constantes y enlace nativo a cfgmgr32.dll para Configuration Manager
    const DN_HAS_PROBLEM: u32 = 0x00000400;

    #[link(name = "cfgmgr32")]
    unsafe extern "system" {
        fn CM_Get_DevNode_Status(
            pulStatus: *mut u32,
            pulProblemNumber: *mut u32,
            dnDevInst: u32,
            ulFlags: u32,
        ) -> u32;
    }

    /// Lee una propiedad moderna mediante SetupDiGetDevicePropertyW.
    unsafe fn read_device_property_string(
        devinfo: HDEVINFO,
        devinfo_data: *mut SP_DEVINFO_DATA,
        key: &DEVPROPKEY,
    ) -> Option<String> {
        let mut prop_type: u32 = 0;
        let mut buffer = [0u16; 512];
        let mut required_size: u32 = 0;

        let ok = unsafe {
            SetupDiGetDevicePropertyW(
                devinfo,
                devinfo_data,
                key as *const DEVPROPKEY as *const _,
                &mut prop_type,
                buffer.as_mut_ptr() as *mut u8,
                (buffer.len() * 2) as u32,
                &mut required_size,
                0,
            )
        };

        if ok == 0 {
            return None;
        }

        let len = buffer.iter().position(|&c| c == 0).unwrap_or(buffer.len());
        if len == 0 {
            return None;
        }
        let s = OsString::from_wide(&buffer[..len])
            .to_string_lossy()
            .trim()
            .to_string();
        if s.is_empty() { None } else { Some(s) }
    }

    /// Lee una propiedad de cadena simple del registro del dispositivo.
    unsafe fn read_registry_string(
        devinfo: HDEVINFO,
        devinfo_data: *mut SP_DEVINFO_DATA,
        property: u32,
    ) -> Option<String> {
        let mut buffer = [0u16; 512];
        let mut required_size: u32 = 0;
        let mut reg_type: u32 = 0;

        let ok = unsafe {
            SetupDiGetDeviceRegistryPropertyW(
                devinfo,
                devinfo_data,
                property,
                &mut reg_type,
                buffer.as_mut_ptr() as *mut u8,
                (buffer.len() * 2) as u32,
                &mut required_size,
            )
        };

        if ok == 0 {
            return None;
        }

        let len = buffer.iter().position(|&c| c == 0).unwrap_or(buffer.len());
        if len == 0 {
            return None;
        }
        let s = OsString::from_wide(&buffer[..len])
            .to_string_lossy()
            .trim()
            .to_string();
        if s.is_empty() { None } else { Some(s) }
    }

    /// Lee una propiedad MULTI_SZ (lista de strings terminados en \0\0) del registro.
    unsafe fn read_registry_multi_string(
        devinfo: HDEVINFO,
        devinfo_data: *mut SP_DEVINFO_DATA,
        property: u32,
    ) -> Vec<String> {
        let mut buffer = [0u16; 2048];
        let mut required_size: u32 = 0;
        let mut reg_type: u32 = 0;

        let ok = unsafe {
            SetupDiGetDeviceRegistryPropertyW(
                devinfo,
                devinfo_data,
                property,
                &mut reg_type,
                buffer.as_mut_ptr() as *mut u8,
                (buffer.len() * 2) as u32,
                &mut required_size,
            )
        };

        if ok == 0 {
            return vec![];
        }

        let mut result = Vec::new();
        let mut start = 0;
        loop {
            if start >= buffer.len() {
                break;
            }
            let end = buffer[start..]
                .iter()
                .position(|&c| c == 0)
                .map(|p| start + p)
                .unwrap_or(buffer.len());
            if end == start {
                break;
            }
            let s = OsString::from_wide(&buffer[start..end])
                .to_string_lossy()
                .trim()
                .to_string();
            if !s.is_empty() {
                result.push(s);
            }
            start = end + 1;
        }
        result
    }

    /// Lee el Instance ID del dispositivo.
    unsafe fn read_device_instance_id(
        devinfo: HDEVINFO,
        devinfo_data: *mut SP_DEVINFO_DATA,
    ) -> Option<String> {
        let mut buffer = [0u16; 512];
        let mut required_size: u32 = 0;

        let ok = unsafe {
            SetupDiGetDeviceInstanceIdW(
                devinfo,
                devinfo_data,
                buffer.as_mut_ptr(),
                buffer.len() as u32,
                &mut required_size,
            )
        };

        if ok == 0 {
            return None;
        }

        let len = buffer.iter().position(|&c| c == 0).unwrap_or(buffer.len());
        if len == 0 {
            return None;
        }
        Some(
            OsString::from_wide(&buffer[..len])
                .to_string_lossy()
                .to_string(),
        )
    }

    /// Genera un ID de DriverPilot a partir del Instance ID del dispositivo.
    fn make_device_id(instance_id: &str) -> String {
        use std::collections::hash_map::DefaultHasher;
        use std::hash::{Hash, Hasher};
        let mut hasher = DefaultHasher::new();
        instance_id.hash(&mut hasher);
        format!("dp_{:016x}", hasher.finish())
    }

    /// Lee el estado del nodo de dispositivo mediante CM_Get_DevNode_Status.
    unsafe fn read_device_status(dev_inst: u32) -> DeviceStatus {
        let mut status: u32 = 0;
        let mut problem_code: u32 = 0;
        let result = unsafe { CM_Get_DevNode_Status(&mut status, &mut problem_code, dev_inst, 0) };
        if result != 0 {
            return DeviceStatus::Ok;
        }
        let has_problem = (status & DN_HAS_PROBLEM) != 0;
        DeviceStatus::from_devnode(has_problem, problem_code)
    }

    /// Enumera todos los dispositivos PnP presentes en el sistema.
    pub fn enumerate_pnp_devices() -> Result<Vec<HardwareDevice>, String> {
        let mut devices = Vec::new();

        let devinfo = unsafe {
            SetupDiGetClassDevsW(
                std::ptr::null(),
                std::ptr::null(),
                std::ptr::null_mut(),
                DIGCF_ALLCLASSES | DIGCF_PRESENT,
            )
        };

        if devinfo == INVALID_HANDLE_VALUE as isize {
            return Err("SetupDiGetClassDevsW devolvió INVALID_HANDLE_VALUE".to_string());
        }

        let mut index = 0u32;
        loop {
            let mut devinfo_data = SP_DEVINFO_DATA {
                cbSize: std::mem::size_of::<SP_DEVINFO_DATA>() as u32,
                ClassGuid: windows_sys::core::GUID {
                    data1: 0,
                    data2: 0,
                    data3: 0,
                    data4: [0u8; 8],
                },
                DevInst: 0,
                Reserved: 0,
            };

            let ok = unsafe { SetupDiEnumDeviceInfo(devinfo, index, &mut devinfo_data) };
            if ok == 0 {
                break;
            }

            let device = unsafe { build_device(devinfo, &mut devinfo_data) };
            if let Some(d) = device {
                // Excluir pseudo-nodos del sistema que no representan hardware auditable.
                // HTREE\ROOT\0 es el nodo raíz del árbol de dispositivos; no tiene
                // controlador propio y no es visible en el Administrador de dispositivos.
                if !d.is_system_pseudo_node() {
                    devices.push(d);
                }
            }

            index += 1;
        }

        unsafe { SetupDiDestroyDeviceInfoList(devinfo) };

        Ok(devices)
    }

    unsafe fn build_device(
        devinfo: HDEVINFO,
        devinfo_data: *mut SP_DEVINFO_DATA,
    ) -> Option<HardwareDevice> {
        let instance_id = unsafe { read_device_instance_id(devinfo, devinfo_data)? };
        let id = make_device_id(&instance_id);

        let name = unsafe {
            read_registry_string(devinfo, devinfo_data, SPDRP_FRIENDLYNAME)
                .or_else(|| read_registry_string(devinfo, devinfo_data, SPDRP_DEVICEDESC))
                .unwrap_or_else(|| "Dispositivo desconocido".to_string())
        };

        let manufacturer =
            unsafe { read_registry_string(devinfo, devinfo_data, SPDRP_MFG).unwrap_or_default() };

        let pnp_class =
            unsafe { read_registry_string(devinfo, devinfo_data, SPDRP_CLASS).unwrap_or_default() };

        let hardware_ids =
            unsafe { read_registry_multi_string(devinfo, devinfo_data, SPDRP_HARDWAREID) };
        let compatible_ids =
            unsafe { read_registry_multi_string(devinfo, devinfo_data, SPDRP_COMPATIBLEIDS) };

        let location =
            unsafe { read_registry_string(devinfo, devinfo_data, SPDRP_LOCATION_INFORMATION) };

        let dev_inst = unsafe { (*devinfo_data).DevInst };
        let status = unsafe { read_device_status(dev_inst) };

        // Propiedades de controlador obtenidas vía SetupDiGetDevicePropertyW (DEVPKEY)
        let driver_version = unsafe {
            read_device_property_string(devinfo, devinfo_data, &DEVPKEY_DEVICE_DRIVERVERSION)
        };
        let driver_provider = unsafe {
            read_device_property_string(devinfo, devinfo_data, &DEVPKEY_DEVICE_DRIVERPROVIDER)
        };
        let driver_date = unsafe {
            read_device_property_string(devinfo, devinfo_data, &DEVPKEY_DEVICE_DRIVERDATE)
        };

        let classification = classify_device(&pnp_class, &manufacturer, &hardware_ids);
        let category = derive_category(&pnp_class, &hardware_ids);

        let guid = unsafe { (*devinfo_data).ClassGuid };
        let class_guid = format!(
            "{{{:08x}-{:04x}-{:04x}-{:02x}{:02x}-{:02x}{:02x}{:02x}{:02x}{:02x}{:02x}}}",
            guid.data1,
            guid.data2,
            guid.data3,
            guid.data4[0],
            guid.data4[1],
            guid.data4[2],
            guid.data4[3],
            guid.data4[4],
            guid.data4[5],
            guid.data4[6],
            guid.data4[7],
        );

        Some(HardwareDevice {
            id,
            name,
            manufacturer,
            pnp_class,
            class_guid,
            device_instance_id: instance_id,
            hardware_ids,
            compatible_ids,
            category,
            classification,
            status,
            driver_version,
            driver_date,
            driver_provider,
            location,
        })
    }
}

#[cfg(target_os = "windows")]
pub use win_impl::enumerate_pnp_devices;

#[cfg(not(target_os = "windows"))]
pub fn enumerate_pnp_devices()
-> Result<Vec<crate::domain::hardware::device::HardwareDevice>, String> {
    Err("La enumeración PnP solo está disponible en Windows".to_string())
}
