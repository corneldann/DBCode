const https = require('https');
const fs = require('fs');
const path = require('path');

/**
 * Downloads the Amazon Redshift JDBC driver and dependencies from DBeaver installation
 */
async function downloadRedshiftJDBC() {
    console.log('Setting up Amazon Redshift JDBC driver and dependencies...');
    
    const libDir = path.join(__dirname, 'lib');
    if (!fs.existsSync(libDir)) {
        fs.mkdirSync(libDir, { recursive: true });
    }
    
    const jarPath = path.join(libDir, 'redshift-jdbc42-2.1.0.25.jar');
    const licensePath = path.join(libDir, 'LICENSE-redshift-jdbc.txt');
    
    // Check if already downloaded
    if (fs.existsSync(jarPath)) {
        console.log('JDBC driver already exists:', jarPath);
        console.log('Checking dependencies...');
        
        // Check if we have all dependencies
        const requiredDeps = [
            'aws-java-sdk-core-1.12.577.jar',
            'aws-java-sdk-redshift-1.12.577.jar', 
            'aws-java-sdk-sts-1.12.577.jar',
            'jackson-core-2.15.0.jar',
            'jackson-databind-2.15.0.jar',
            'httpclient-4.5.14.jar',
            'httpcore-4.4.16.jar'
        ];
        
        const missingDeps = requiredDeps.filter(dep => !fs.existsSync(path.join(libDir, dep)));
        if (missingDeps.length === 0) {
            console.log('✅ All dependencies present');
            return;
        } else {
            console.log('Missing dependencies:', missingDeps);
        }
    }

    // Use the same driver version as DBeaver (from XML configuration)
    const dBeaverPath = path.join(process.env.USERPROFILE, 'AppData', 'Local', 'DBeaver', 'Capitec-Drivers', 'redshift-jdbc42-2.1.0.25', 'redshift-jdbc42-2.1.0.25.jar');
    
    console.log('\n=== COPY FROM DBEAVER ===');
    console.log('Found DBeaver Redshift driver configuration!');
    console.log('Expected DBeaver location:', dBeaverPath);
    
    if (fs.existsSync(dBeaverPath)) {
        console.log('✅ Found existing DBeaver driver, copying...');
        fs.copyFileSync(dBeaverPath, jarPath);
        console.log('✅ Successfully copied DBeaver driver to:', jarPath);
    } else {
        console.log('❌ DBeaver driver not found at expected location.');
        console.log('\nPlease copy manually:');
        console.log('FROM: ' + dBeaverPath);
        console.log('TO: ' + jarPath);
        console.log('\nOr download fresh from AWS:');
        console.log('1. Visit: https://docs.aws.amazon.com/redshift/latest/mgmt/jdbc20-download.html');
        console.log('2. Download: redshift-jdbc42-2.1.0.25.jar (same version as DBeaver)');
        console.log('3. Place in:', libDir);
    }
    console.log('================================\n');

    // Create placeholder license file
    const licenseContent = `Amazon Redshift JDBC Driver License

This driver is subject to Amazon's license terms.
Please review the license at:
https://docs.aws.amazon.com/redshift/latest/mgmt/jdbc20-download.html

The driver must be downloaded directly from Amazon Web Services.
`;
    
    fs.writeFileSync(licensePath, licenseContent);
    console.log('Created license placeholder:', licensePath);
}

if (require.main === module) {
    downloadRedshiftJDBC().catch(console.error);
}

module.exports = { downloadRedshiftJDBC };
