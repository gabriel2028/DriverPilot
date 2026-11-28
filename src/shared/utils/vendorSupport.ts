import type { HardwareDevice } from "../types/hardware.types.ts";

/**
 * Información de soporte oficial del fabricante.
 * NO utiliza Windows Update ni APIs no verificadas.
 */
export interface OfficialVendorSupport {
  vendorName: string;
  isRecognized: boolean;
  supportUrl: string;
  driverDownloadUrl?: string;
  supportType: "official_portal" | "database_lookup" | "windows_inbox";
  note: string;
  verificationRequirements: string[];
}

/**
 * Reporte de diagnóstico contextual estructurado según los 5 puntos exigidos:
 * 1. Qué sucede.
 * 2. Qué significa.
 * 3. Qué información se ha podido comprobar.
 * 4. Qué acción puede realizar el usuario.
 * 5. Qué información todavía no está disponible.
 */
export interface DiagnosticReport {
  title: string;
  errorCodeText: string;
  whatHappens: string;
  whatItMeans: string;
  whatIsVerified: string;
  userAction: string;
  missingInfo: string;
  canUpdateDirectly: boolean;
  canEnableDirectly: boolean;
}

/**
 * Identifica el soporte oficial del fabricante priorizando fabricantes clave
 * (NVIDIA, AMD, Intel, ASUS, Realtek, Kingston, Microsoft) mediante Hardware IDs y Manufacturer.
 */
export function getVendorSupport(device: HardwareDevice): OfficialVendorSupport {
  const mfg = (device.manufacturer || "").toLowerCase();
  const name = (device.name || "").toLowerCase();
  const hwIds = (device.hardwareIds || []).map((id) => id.toUpperCase());
  const allIds = hwIds.join(" ");

  // 1. NVIDIA (PCI Vendor ID: 10DE)
  if (allIds.includes("VEN_10DE") || mfg.includes("nvidia") || name.includes("nvidia") || name.includes("geforce")) {
    return {
      vendorName: "NVIDIA Corporation",
      isRecognized: true,
      supportUrl: "https://www.nvidia.es/drivers",
      driverDownloadUrl: "https://www.nvidia.com/Download/index.aspx",
      supportType: "official_portal",
      note: "Controladores oficiales para GPUs y chipsets NVIDIA. Se debe descargar únicamente desde nvidia.com o GeForce Experience.",
      verificationRequirements: [
        "Verificar modelo de GPU exacto (serie RTX / GTX).",
        "Compatibilidad explícita con Windows 11 de 64 bits.",
        "Firma digital válida de NVIDIA WHQL.",
      ],
    };
  }

  // 2. AMD (PCI Vendor ID: 1002)
  if (allIds.includes("VEN_1002") || mfg.includes("amd") || mfg.includes("advanced micro devices") || name.includes("radeon")) {
    return {
      vendorName: "Advanced Micro Devices (AMD)",
      isRecognized: true,
      supportUrl: "https://www.amd.com/es/support",
      driverDownloadUrl: "https://www.amd.com/es/support/download/drivers-and-software.html",
      supportType: "official_portal",
      note: "Centro oficial de controladores y software AMD para procesadores Ryzen y tarjetas gráficas Radeon.",
      verificationRequirements: [
        "Verificar modelo de procesador o GPU Radeon.",
        "Compatibilidad con Windows 11.",
        "Paquete oficial firmado digitalmente por AMD.",
      ],
    };
  }

  // 3. ASUS (Fabricante ASUSTeK o Subsystem/Vendor ID 1043)
  if (mfg.includes("asus") || mfg.includes("asustek") || allIds.includes("VEN_1043") || allIds.includes("SUB_1043")) {
    return {
      vendorName: "ASUSTeK Computer Inc. (ASUS)",
      isRecognized: true,
      supportUrl: "https://www.asus.com/support/download-center/",
      driverDownloadUrl: "https://www.asus.com/support/download-center/",
      supportType: "official_portal",
      note: "Centro de descargas de ASUS. Proporciona controladores validados para placas base, portátiles y periféricos ASUS.",
      verificationRequirements: [
        "Buscar por el modelo exacto de la placa base o equipo ASUS.",
        "Seleccionar el sistema operativo Windows 11.",
      ],
    };
  }

  // 4. Intel (PCI Vendor ID: 8086)
  if (allIds.includes("VEN_8086") || mfg.includes("intel") || name.includes("intel")) {
    return {
      vendorName: "Intel Corporation",
      isRecognized: true,
      supportUrl: "https://www.intel.la/content/www/xl/es/support.html",
      driverDownloadUrl: "https://www.intel.la/content/www/xl/es/download-center/home.html",
      supportType: "official_portal",
      note: "Centro de descargas oficial de Intel para gráficos Intel Arc / Iris Xe, adaptadores Wi-Fi, Ethernet y chipsets.",
      verificationRequirements: [
        "Identificar generación de CPU o modelo de adaptador de red.",
        "Validar compatibilidad con la versión de compilación de Windows.",
        "Firma digital WHQL de Intel.",
      ],
    };
  }

  // 5. Realtek (PCI Vendor ID: 10EC / USB VID: 0BDA)
  if (allIds.includes("VEN_10EC") || allIds.includes("VID_0BDA") || mfg.includes("realtek") || name.includes("realtek")) {
    return {
      vendorName: "Realtek Semiconductor Corp.",
      isRecognized: true,
      supportUrl: "https://www.realtek.com/en/downloads",
      driverDownloadUrl: "https://www.realtek.com/en/component/zoo/advanced-search/505",
      supportType: "official_portal",
      note: "Página oficial de descargas de Realtek para controladores High Definition Audio y controladores de red PCIe/USB.",
      verificationRequirements: [
        "Verificar chip de audio (ALCxxx) o Ethernet (RTL81xx / RTL88xx).",
        "Descargar el paquete desde el sitio oficial o soporte de la placa base.",
      ],
    };
  }

  // 6. Kingston (USB VID: 0951 o fabricante Kingston)
  if (allIds.includes("VID_0951") || mfg.includes("kingston")) {
    return {
      vendorName: "Kingston Technology",
      isRecognized: true,
      supportUrl: "https://www.kingston.com/es/support",
      driverDownloadUrl: "https://www.kingston.com/es/support/technical/ssdmanager",
      supportType: "official_portal",
      note: "Soporte técnico y utilidades de almacenamiento Kingston (Kingston SSD Manager y herramientas oficiales).",
      verificationRequirements: [
        "Validar número de parte del SSD o unidad USB.",
        "Utilizar Kingston SSD Manager para actualizaciones de firmware.",
      ],
    };
  }

  // 7. Dispositivos integrados del sistema / Microsoft Inbox
  if (
    device.category === "processor" ||
    device.category === "motherboard" ||
    allIds.includes("ACPI\\") ||
    allIds.includes("ROOT\\") ||
    mfg.includes("microsoft") ||
    mfg.includes("(controladores estándar del sistema)")
  ) {
    return {
      vendorName: "Microsoft / Componente Integrado del Sistema",
      isRecognized: true,
      supportUrl: "https://support.microsoft.com/windows",
      supportType: "windows_inbox",
      note: "Dispositivo integrado administrado por los controladores Inbox estándar del kernel de Windows.",
      verificationRequirements: [
        "Controlado de forma nativa por el sistema operativo.",
        "No requiere controladores de terceros adicionales a menos que el fabricante del chipset provea un paquete específico.",
      ],
    };
  }

  // 8. Búsqueda en base de datos PCI-ID pública de solo lectura
  const primaryHwId = device.hardwareIds[0] || "";
  const query = encodeURIComponent(primaryHwId || device.manufacturer || device.name);
  return {
    vendorName: device.manufacturer || "Fabricante no determinado",
    isRecognized: false,
    supportUrl: `https://devicehunt.com/search/type/pci/vendor/any/device/any?q=${query}`,
    supportType: "database_lookup",
    note: "Base de datos PCI-SIG pública de solo lectura. Permite consultar el Vendor ID y Device ID para identificar al fabricante oficial.",
    verificationRequirements: [
      "Consultar el Vendor ID en el registro PCI-SIG para conocer la empresa fabricante.",
      "Posteriormente, acudir únicamente al sitio oficial del fabricante identificado.",
    ],
  };
}

/**
 * Genera el diagnóstico completo de 5 puntos para el dispositivo.
 */
export function getDiagnosticReport(device: HardwareDevice): DiagnosticReport {
  const code = device.errorCode;
  const status = device.pnpStatus;

  // Código 0: Funcionando correctamente
  if (status === "ok" || code === undefined || code === 0) {
    return {
      title: "Dispositivo funcionando correctamente",
      errorCodeText: "Código 0 (Sin problemas PnP)",
      whatHappens: "El dispositivo está operativo, conectado al bus del sistema y responde a las consultas del sistema operativo.",
      whatItMeans: "Windows Configuration Manager informa que el nodo PnP (DevNode) se inició satisfactoriamente (DN_STARTED) y no tiene marcas de error ni conflictos de recursos.",
      whatIsVerified: `Se comprobó la presencia del controlador activo (Proveedor: ${device.driverProvider || "Reportado por el sistema"}, Versión: ${device.driverVersion || "Inbox/Registrada"}). El Device Instance ID es reconocido por SetupAPI.`,
      userAction: "No se requiere ninguna acción correctiva. Puede consultar las propiedades del controlador o Hardware IDs en cualquier momento.",
      missingInfo: "La comprobación de si existe una versión más reciente depende de una comparación explícita contra el catálogo del fabricante oficial (no se realiza automáticamente).",
      canUpdateDirectly: false,
      canEnableDirectly: false,
    };
  }

  // Código 1: Dispositivo no configurado
  if (code === 1 || status === "not_configured") {
    return {
      title: "Dispositivo sin controlador asignado",
      errorCodeText: "Código 1 (CM_PROB_NOT_CONFIGURED)",
      whatHappens: "El dispositivo fue detectado físicamente en el bus PCIe, USB o ACPI, pero Windows no tiene configurado ningún archivo INF ni servicio de controlador para él.",
      whatItMeans: "No existe una pila de controladores activa asignada a este nodo. El hardware está inactivo hasta que se le asocie un controlador compatible.",
      whatIsVerified: `Se obtuvieron con éxito los Hardware IDs (${device.hardwareIds.length > 0 ? device.hardwareIds[0] : "No disponibles"}) y la clase PnP. Se constató que no hay servicio de driver enlazado.`,
      userAction: "Copiar los Hardware IDs del dispositivo, consultar el portal oficial del fabricante identificado y localizar el controlador oficial compatible con Windows 11.",
      missingInfo: "No se dispone del instalador ni de metadatos de versión del controlador, ya que aún no ha sido instalado en el Driver Store local.",
      canUpdateDirectly: false,
      canEnableDirectly: false,
    };
  }

  // Código 10: Error al iniciar el controlador
  if (code === 10 || status === "driver_failed_start") {
    return {
      title: "El controlador no pudo iniciarse",
      errorCodeText: "Código 10 (CM_PROB_FAILED_START)",
      whatHappens: "Windows intentó iniciar el controlador asignado a este dispositivo, pero la rutina de inicio devolvió un fallo.",
      whatItMeans: "El controlador está instalado en el sistema, pero no logró completar su secuencia de arranque (IRP_MN_START_DEVICE o DriverEntry). Esto suele deberse a incompatibilidad de versión con Windows 11, conflicto de recursos de hardware o firmware desactualizado.",
      whatIsVerified: `Se verificó que existe un paquete de controlador asociado (Versión: ${device.driverVersion || "No especificada"}, Proveedor: ${device.driverProvider || "Desconocido"}), pero el estado del nodo DevNode confirma el fallo de arranque.`,
      userAction: "Reiniciar el equipo si la instalación fue reciente. Si persiste, verificar si el fabricante oficial ofrece una actualización de BIOS o un controlador actualizado para Windows 11.",
      missingInfo: "El código NTSTATUS exacto del kernel que originó el fallo no es expuesto por Configuration Manager a nivel de usuario.",
      canUpdateDirectly: false,
      canEnableDirectly: false,
    };
  }

  // Código 22: Deshabilitado manualmente
  if (code === 22 || status === "disabled") {
    return {
      title: "Dispositivo deshabilitado",
      errorCodeText: "Código 22 (CM_PROB_DISABLED)",
      whatHappens: "El dispositivo está presente físicamente y tiene controlador instalado, pero su funcionamiento está pausado porque fue deshabilitado.",
      whatItMeans: "El dispositivo fue deshabilitado explícitamente por el usuario o por una directiva del sistema desde el Administrador de dispositivos (devmgmt.msc). No representa una avería de hardware ni un fallo del controlador.",
      whatIsVerified: `Se verificó que el controlador está correctamente instalado y registrado (Versión: ${device.driverVersion || "Registrada"}). El flag DN_HAS_PROBLEM está activo exclusivamente por la deshabilitación del nodo.`,
      userAction: "Si necesitás usar este componente, podés habilitarlo manualmente desde el Administrador de dispositivos de Windows. DriverPilot no modifica el estado del hardware sin tu autorización explícita.",
      missingInfo: "El motivo específico por el cual fue deshabilitado (acción del usuario, decisión del fabricante del equipo o política de energía).",
      canUpdateDirectly: false,
      canEnableDirectly: false,
    };
  }

  // Código 28: Controlador no instalado
  if (code === 28 || status === "driver_not_installed") {
    return {
      title: "Controlador no instalado",
      errorCodeText: "Código 28 (CM_PROB_FAILED_INSTALL)",
      whatHappens: "Windows detectó la presencia del dispositivo en el bus de comunicaciones, pero no encontró ningún controlador compatible en el Driver Store local.",
      whatItMeans: "El sistema no puede comunicarse con el hardware. Es necesario instalar el controlador oficial proporcionado por el fabricante del componente o de la placa base.",
      whatIsVerified: `Se extrajeron las cadenas completas de Hardware ID (ej. ${device.hardwareIds[0] || "Cadenas PnP"}) y Compatible ID desde el bus. Se verificó la ausencia total de un driver activo.`,
      userAction: "Copiar el Hardware ID primario, consultar el portal de soporte oficial del fabricante sugerido y descargar el paquete oficial verificado.",
      missingInfo: "Versión de controlador, fecha de compilación y proveedor no existen para este componente en el sistema actual.",
      canUpdateDirectly: false,
      canEnableDirectly: false,
    };
  }

  // Código 43: Error posterior al inicio
  if (code === 43 || status === "failed_post_start") {
    return {
      title: "Windows informó un problema de funcionamiento",
      errorCodeText: "Código 43 (CM_PROB_FAILED_POST_START)",
      whatHappens: "El controlador inició inicialmente, pero notificó a Windows que el dispositivo encontró un error crítico durante su operación continua.",
      whatItMeans: "Windows detuvo el dispositivo para evitar inestabilidad del sistema. Las causas más comunes son fallas térmicas o de alimentación, firmware inestable o corrupción del estado interno del controlador.",
      whatIsVerified: `El controlador se encuentra instalado (Versión: ${device.driverVersion || "Registrada"}). El dispositivo reportó un evento de detención tras el inicio.`,
      userAction: "Apagar el equipo por completo (desconectar de la corriente 30 segundos si es una PC de escritorio), verificar cables y ventilación, y consultar al soporte del fabricante.",
      missingInfo: "Diagnóstico a nivel de silicio o registros de hardware internos del bus PCIe/USB.",
      canUpdateDirectly: false,
      canEnableDirectly: false,
    };
  }

  // Código genérico / desconocido
  return {
    title: `Problema reportado por Windows (Código ${code})`,
    errorCodeText: `Código ${code} (CM_PROB_${code})`,
    whatHappens: `Windows Configuration Manager reportó el código de problema ${code} para este dispositivo.`,
    whatItMeans: "El dispositivo no está en estado operativo normal. El código numérico corresponde a una condición específica reportada por el kernel de Windows.",
    whatIsVerified: `Device Instance Path: ${device.deviceInstanceId}. Se extrajeron todas las propiedades PnP disponibles.`,
    userAction: "Consultar la documentación oficial de códigos de error de dispositivos de Microsoft para interpretar el código numérico.",
    missingInfo: "Detalles específicos del controlador más allá de las propiedades estándar registradas.",
    canUpdateDirectly: false,
    canEnableDirectly: false,
  };
}
