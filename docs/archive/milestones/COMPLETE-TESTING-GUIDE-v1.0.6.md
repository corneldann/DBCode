# 🧪 Redshift Copilot Tool - Complete Testing Guide v1.0.6

## 🎯 **TESTING OBJECTIVE**
Verify that the Language Model Tool registration fix in v1.0.6 successfully resolves the "Tool was not contributed" error and enables the Redshift tool to appear in Copilot Chat's "Select Tools" button.

---

## 📋 **PRE-TESTING CHECKLIST**

### ✅ **Extension Status**
```powershell
# Check if extension is installed
code --list-extensions | findstr redshift-team.vscode-redshift-copilot-tool

# Expected output: redshift-team.vscode-redshift-copilot-tool
```

### ✅ **VS Code Version**
- **Minimum Required**: VS Code 1.95.0+
- **Check Version**: Help → About → Version should be 1.95.0 or higher

---

## 🧪 **TEST SEQUENCE**

### **Test 1: Extension Host Output Check**
1. **Open Developer Tools**: `Help > Toggle Developer Tools`
2. **Go to Console Tab**
3. **Look for Extension Messages**:
   ```
   ✅ Expected: "Redshift chat participant registered as @redshift"
   ✅ Expected: "Redshift Language Model Tool registered for Copilot Chat tools"
   ❌ Should NOT see: "Tool 'redshift-database-tool' was not contributed"
   ```

### **Test 2: API Registration Verification**
1. **Open Developer Console** (`F12`)
2. **Paste Test Script**:
   ```javascript
   // Copy content from test-tool-registration-detailed.js
   ```
3. **Expected Results**:
   ```
   ✅ Test 1 PASSED: VS Code Language Model API available
   ✅ Test 2 PASSED: Language Model Tools list accessible  
   ✅ Test 3 PASSED: Redshift Database Tool found!
   ✅ Test 4 PASSED: Tool has required properties
   ```

### **Test 3: Chat Participant (Existing Functionality)**
1. **Open Copilot Chat** (`Ctrl+Shift+I`)
2. **Test Direct Commands**:
   ```
   @redshift setup
   @redshift test host=my-cluster.redshift.amazonaws.com database=dev
   @redshift help
   ```
3. **Expected**: Commands execute without errors

### **Test 4: Language Model Tool Discovery (NEW!)**
1. **Open Copilot Chat**
2. **Look for "Select Tools" Button** (usually top-right or in chat interface)
3. **Click "Select Tools"**
4. **Expected**: "Redshift Database Tool" appears in the tools list
5. **Tool Description**: "Execute SQL queries and manage Amazon Redshift databases with OAuth SSO authentication"

### **Test 5: Natural Language Tool Invocation**
1. **In Copilot Chat, try these queries**:
   ```
   "Can you help me with Redshift database operations?"
   "I need to query my Amazon Redshift cluster"
   "Show me tools for database connectivity"
   "What database tools are available?"
   ```
2. **Expected**: Copilot should mention or automatically select the Redshift Database Tool

---

## 🎯 **SUCCESS CRITERIA**

### ✅ **Extension Registration**
- [ ] Extension loads without "Tool was not contributed" error
- [ ] Both chat participant and language model tool register successfully
- [ ] No TypeScript compilation errors

### ✅ **Chat Participant (@redshift)**
- [ ] `@redshift help` shows available commands
- [ ] `@redshift setup` initiates JDBC setup
- [ ] Commands execute without registration errors

### ✅ **Language Model Tool** 
- [ ] Tool appears in "Select Tools" button in Copilot Chat
- [ ] Tool has correct name: "Redshift Database Tool"
- [ ] Tool has proper description and capabilities
- [ ] Copilot can automatically select the tool for Redshift queries

### ✅ **Dual Integration**
- [ ] Both modes work simultaneously
- [ ] Session state is shared between modes
- [ ] No conflicts between chat participant and language model tool

---

## 🐛 **TROUBLESHOOTING**

### **Issue: "Select Tools" Button Not Visible**
```
Cause: VS Code version too old or Copilot Chat not fully loaded
Fix: 
1. Update VS Code to 1.95.0+
2. Restart VS Code
3. Open Copilot Chat and wait for full initialization
```

### **Issue: Tool Not in Tools List**
```
Cause: Registration error or extension not activated
Fix:
1. Check Developer Console for errors
2. Run test-tool-registration-detailed.js script
3. Reload VS Code window (Ctrl+Shift+P > "Reload Window")
```

### **Issue: @redshift Commands Fail**
```
Cause: Chat participant registration issue
Fix:
1. Check if extension activated properly
2. Look for "Redshift chat participant registered" message
3. Try restarting VS Code
```

---

## 📊 **TEST RESULTS TEMPLATE**

**Date**: ___________  
**VS Code Version**: ___________  
**Extension Version**: 1.0.6

### Test Results:
- [ ] ✅ Extension loads without errors
- [ ] ✅ Chat participant (@redshift) functional  
- [ ] ✅ Language Model Tool appears in "Select Tools"
- [ ] ✅ Natural language tool invocation works
- [ ] ✅ Shared session state between modes

### Issues Found:
```
(List any issues encountered during testing)
```

### Overall Status:
- [ ] 🎉 **PASS** - Dual Copilot integration working perfectly
- [ ] ⚠️ **PARTIAL** - Some functionality working, issues noted
- [ ] ❌ **FAIL** - Major issues preventing functionality

---

## 🚀 **NEXT STEPS AFTER SUCCESSFUL TEST**

1. **Test Real Database Connection** (if available)
2. **Verify OAuth Flow** with actual Redshift cluster
3. **Test SQL Query Execution** 
4. **Document Real-World Usage Examples**
5. **Share Success with Development Team**

**Happy Testing! 🎉**
