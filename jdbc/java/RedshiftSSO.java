import java.sql.*;
import java.util.*;
import java.io.*;

/**
 * Java helper class for Amazon Redshift SSO authentication
 * Uses the official Redshift JDBC driver with OAuth support
 */
public class RedshiftSSO {
      public static void main(String[] args) {
        if (args.length < 9) {
            System.err.println("Usage: java RedshiftSSO <host> <port> <database> <user> <accessToken> <clientId> <tenantId> <scope> <sql>");
            System.exit(1);
        }
        
        String host = args[0];
        int port = Integer.parseInt(args[1]);
        String database = args[2];
        String user = args[3];
        String accessToken = args[4];
        String clientId = args[5];
        String tenantId = args[6];
        String scope = args[7];
        String sql = args[8];
        
        try {
            executeQuery(host, port, database, user, accessToken, clientId, tenantId, scope, sql);
        } catch (Exception e) {
            System.err.println("Error: " + e.getMessage());
            e.printStackTrace();
            System.exit(1);
        }
    }      public static void executeQuery(String host, int port, String database, String user, 
                                  String accessToken, String clientId, String tenantId, String scope, String sql) 
                                  throws SQLException, ClassNotFoundException {
          // Build Redshift JDBC URL with OAuth parameters using DBeaver format
        String jdbcUrl = String.format(
            "jdbc:redshift://%s:%d/%s?" +
            "user=%s&" +
            "plugin_name=com.amazon.redshift.plugin.BrowserAzureOAuth2CredentialsProvider&" +
            "idp_tenant=%s&" +
            "client_id=%s&" +
            "client_secret=&" +  // Empty for public client
            "scope=%s&" +  // Use the full DBeaver scope
            "access_token=%s&" +
            "ssl=true",
            host, port, database, user, tenantId, clientId, scope, accessToken
        );
        
        // Debug output
        System.err.println("JDBC URL (access_token redacted): " + 
            jdbcUrl.replaceAll("access_token=[^&]*", "access_token=***"));
        
        Connection conn = null;
        Statement stmt = null;
        ResultSet rs = null;
        
        try {            // Register Redshift driver
            Class.forName("com.amazon.redshift.jdbc42.Driver");
            
            // Create connection
            System.err.println("Connecting to Redshift...");
            conn = DriverManager.getConnection(jdbcUrl);
            System.err.println("Connected successfully!");
            
            // Execute query
            stmt = conn.createStatement();
            System.err.println("Executing query: " + sql);
            rs = stmt.executeQuery(sql);
            
            // Get metadata
            ResultSetMetaData meta = rs.getMetaData();
            int columnCount = meta.getColumnCount();
            
            // Start JSON output
            System.out.println("{");
            System.out.println("  \"columns\": [");
            
            // Output column metadata
            for (int i = 1; i <= columnCount; i++) {
                if (i > 1) System.out.print(",");
                System.out.println("    {");
                System.out.println("      \"name\": \"" + escapeJson(meta.getColumnName(i)) + "\",");
                System.out.println("      \"type\": \"" + escapeJson(meta.getColumnTypeName(i)) + "\",");
                System.out.println("      \"nullable\": " + (meta.isNullable(i) == ResultSetMetaData.columnNullable));
                System.out.print("    }");
            }
            
            System.out.println("\n  ],");
            System.out.println("  \"rows\": [");
              // Output rows
            int actualRowCount = 0;
            boolean firstRow = true;
            while (rs.next()) {
                actualRowCount++;
                if (!firstRow) System.out.print(",");
                firstRow = false;
                
                System.out.print("    [");
                for (int i = 1; i <= columnCount; i++) {
                    if (i > 1) System.out.print(", ");
                    String value = rs.getString(i);
                    if (value == null) {
                        System.out.print("null");
                    } else {
                        System.out.print("\"" + escapeJson(value) + "\"");
                    }
                }
                System.out.println("]");
            }
            
            System.out.println("  ],");
            System.out.println("  \"rowCount\": " + actualRowCount);
            System.out.println("}");
            
        } finally {
            // Clean up resources
            if (rs != null) try { rs.close(); } catch (SQLException e) {}
            if (stmt != null) try { stmt.close(); } catch (SQLException e) {}
            if (conn != null) try { conn.close(); } catch (SQLException e) {}
        }
    }
    
    private static String escapeJson(String value) {
        if (value == null) return "";
        return value.replace("\\", "\\\\")
                   .replace("\"", "\\\"")
                   .replace("\n", "\\n")
                   .replace("\r", "\\r")
                   .replace("\t", "\\t");
    }
    
    private static int getRowCount(ResultSet rs) {
        try {
            int currentRow = rs.getRow();
            rs.last();
            int count = rs.getRow();
            if (currentRow == 0) {
                rs.beforeFirst();
            } else {
                rs.absolute(currentRow);
            }
            return count;
        } catch (SQLException e) {
            return -1; // Unknown row count
        }
    }
}
