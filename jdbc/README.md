# JDBC Driver Setup for Amazon Redshift SSO

This directory contains the Java JDBC solution for Redshift SSO authentication using the official Amazon Redshift JDBC driver.

## Directory Structure

```
jdbc/
├── lib/                    # JDBC driver JAR files
│   ├── redshift-jdbc42-2.1.0.33.jar  # Main Redshift JDBC driver
│   └── LICENSE-redshift-jdbc.txt      # Redshift JDBC driver license
├── java/                   # Java helper classes
│   ├── RedshiftSSO.java    # Main SSO helper class
│   └── lib/               # Compiled Java classes
│       └── RedshiftSSO.class
├── README.md              # This file
└── install-jdbc.js       # Node.js script to download JDBC driver
```

## Required JDBC Driver

Download the Amazon Redshift JDBC driver from:
https://docs.aws.amazon.com/redshift/latest/mgmt/jdbc20-download.html

Place the JAR file in the `lib/` directory as `redshift-jdbc42-2.1.0.33.jar`

## Java Dependencies

The Java helper class requires:
- Java 8 or higher
- Amazon Redshift JDBC driver
- No additional dependencies required

## Usage

1. Run `node install-jdbc.js` to automatically download the JDBC driver
2. Compile the Java class: `javac -cp lib/redshift-jdbc42-2.1.0.33.jar java/RedshiftSSO.java -d java/lib/`
3. Use from Node.js via the `RedshiftJDBCHelper` class in `../src/redshift-jdbc-helper.ts`

## Authentication Flow

1. Node.js obtains Azure AD token using existing OAuth flow
2. Node.js spawns Java subprocess with connection parameters
3. Java uses official Redshift JDBC driver with BrowserAzureOAuth2CredentialsProvider
4. Java executes SQL query and returns results as JSON
5. Node.js parses results and returns to VS Code extension

This approach ensures 100% compatibility with DBeaver's SSO flow.
