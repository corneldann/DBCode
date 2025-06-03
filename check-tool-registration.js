/**
 * Simple script to check if the Language Model Tool is properly registered
 * Run this in VS Code Developer Console to check registration status
 */

// Check if VS Code Language Model API is available
if (typeof vscode !== 'undefined' && vscode.lm) {
    console.log('✅ VS Code Language Model API available');
    
    // Check available tools
    if (vscode.lm.tools) {
        console.log('Available Language Model Tools:');
        console.log(vscode.lm.tools);
        
        // Look for our specific tool
        const redshiftTool = vscode.lm.tools.find(tool => tool.name === 'redshift-database-tool');
        if (redshiftTool) {
            console.log('✅ Redshift Database Tool found!');
            console.log('Tool details:', redshiftTool);
        } else {
            console.log('❌ Redshift Database Tool NOT found');
            console.log('Available tool names:', vscode.lm.tools.map(t => t.name));
        }
    } else {
        console.log('❌ vscode.lm.tools not available');
    }
} else {
    console.log('❌ VS Code Language Model API not available');
    console.log('This script should be run in VS Code Developer Console');
}
