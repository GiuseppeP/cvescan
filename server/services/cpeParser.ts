// CPE Parser Service for extracting operating system information from CPE names
// CPE Format: cpe:2.3:part:vendor:product:version:update:edition:language:sw_edition:target_sw:target_hw:other

interface CPEComponents {
  part: string;
  vendor: string;
  product: string;
  version: string;
  update: string;
  edition: string;
  language: string;
  swEdition: string;
  targetSw: string;
  targetHw: string;
  other: string;
}

// Mapping of common vendors and products to their OS categories
const OS_MAPPINGS: Record<string, string> = {
  'microsoft': 'windows',
  'apple': 'macos',
  'linux': 'linux',
  'ubuntu': 'linux',
  'debian': 'linux',
  'redhat': 'linux',
  'centos': 'linux',
  'fedora': 'linux',
  'suse': 'linux',
  'oracle': 'linux',
  'amazon': 'linux',
  'freebsd': 'unix',
  'openbsd': 'unix',
  'netbsd': 'unix',
  'sun': 'unix',
  'solaris': 'unix',
  'aix': 'unix',
  'hpux': 'unix',
  'google': 'android',
  'android': 'android',
  'ios': 'ios'
};

const PRODUCT_MAPPINGS: Record<string, string> = {
  'windows': 'windows',
  'windows_10': 'windows',
  'windows_11': 'windows',
  'windows_server': 'windows',
  'windows_server_2019': 'windows',
  'windows_server_2022': 'windows',
  'macos': 'macos',
  'mac_os_x': 'macos',
  'linux_kernel': 'linux',
  'ubuntu_linux': 'linux',
  'debian_linux': 'linux',
  'android': 'android',
  'ios': 'ios',
  'iphone_os': 'ios'
};

export function parseCPE(cpeString: string): CPEComponents | null {
  try {
    // Handle both CPE 2.2 and 2.3 formats
    let parts: string[];
    
    if (cpeString.startsWith('cpe:2.3:')) {
      parts = cpeString.split(':');
      if (parts.length < 11) return null;
      
      return {
        part: parts[2] || '',
        vendor: parts[3] || '',
        product: parts[4] || '',
        version: parts[5] || '',
        update: parts[6] || '',
        edition: parts[7] || '',
        language: parts[8] || '',
        swEdition: parts[9] || '',
        targetSw: parts[10] || '',
        targetHw: parts[11] || '',
        other: parts[12] || ''
      };
    } else if (cpeString.startsWith('cpe:/')) {
      // CPE 2.2 format - simplified parsing
      const cpe22Parts = cpeString.substring(5).split(':');
      if (cpe22Parts.length < 4) return null;
      
      return {
        part: cpe22Parts[0] || '',
        vendor: cpe22Parts[1] || '',
        product: cpe22Parts[2] || '',
        version: cpe22Parts[3] || '',
        update: cpe22Parts[4] || '',
        edition: cpe22Parts[5] || '',
        language: '',
        swEdition: '',
        targetSw: '',
        targetHw: '',
        other: ''
      };
    }
    
    return null;
  } catch (error) {
    console.warn('Failed to parse CPE string:', cpeString, error);
    return null;
  }
}

export function extractOSFromCPE(cpe: CPEComponents): string[] {
  const operatingSystems: string[] = [];
  
  // Check if this is an operating system (part = 'o')
  if (cpe.part === 'o') {
    // Check vendor mapping
    const vendorOS = OS_MAPPINGS[cpe.vendor.toLowerCase()];
    if (vendorOS) {
      operatingSystems.push(vendorOS);
    }
    
    // Check product mapping
    const productOS = PRODUCT_MAPPINGS[cpe.product.toLowerCase()];
    if (productOS && !operatingSystems.includes(productOS)) {
      operatingSystems.push(productOS);
    }
    
    // Special handling for common OS patterns
    const product = cpe.product.toLowerCase();
    const vendor = cpe.vendor.toLowerCase();
    
    if (product.includes('windows') || vendor === 'microsoft') {
      if (!operatingSystems.includes('windows')) {
        operatingSystems.push('windows');
      }
    }
    
    if (product.includes('linux') || product.includes('ubuntu') || 
        product.includes('debian') || product.includes('redhat') ||
        product.includes('centos') || product.includes('fedora')) {
      if (!operatingSystems.includes('linux')) {
        operatingSystems.push('linux');
      }
    }
    
    if (product.includes('macos') || product.includes('mac_os') || 
        (vendor === 'apple' && product.includes('os'))) {
      if (!operatingSystems.includes('macos')) {
        operatingSystems.push('macos');
      }
    }
    
    if (product.includes('android') || vendor === 'google') {
      if (!operatingSystems.includes('android')) {
        operatingSystems.push('android');
      }
    }
    
    if (product.includes('ios') || product.includes('iphone')) {
      if (!operatingSystems.includes('ios')) {
        operatingSystems.push('ios');
      }
    }
  }
  
  return operatingSystems;
}

export function parseCPEsForOS(cpeStrings: string[]): string[] {
  const allOS: string[] = [];
  
  for (const cpeString of cpeStrings) {
    const cpe = parseCPE(cpeString);
    if (cpe) {
      const osNames = extractOSFromCPE(cpe);
      for (const os of osNames) {
        if (!allOS.includes(os)) {
          allOS.push(os);
        }
      }
    }
  }
  
  return allOS;
}

export function getOSDisplayName(osCode: string): string {
  const displayNames: Record<string, string> = {
    'windows': 'Windows',
    'linux': 'Linux',
    'macos': 'macOS',
    'android': 'Android',
    'ios': 'iOS',
    'unix': 'Unix'
  };
  
  return displayNames[osCode] || osCode.charAt(0).toUpperCase() + osCode.slice(1);
}
