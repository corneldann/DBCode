# 🧪 DUAL COPILOT INTEGRATION TEST GUIDE

## 🎯 **Test Objective**
Verify that the @redshift tool works in **BOTH** modes:
1. **Chat Participant** - Direct `@redshift` commands
2. **Language Model Tool** - Available in "Select Tools" button

---

## 🔧 **Pre-Test Setup**

### ✅ Extension Installation
- **Status**: ✅ `vscode-redshift-copilot-tool-1.0.4.vsix` installed successfully
- **Version**: 1.0.4 with dual integration
- **Features**: Chat Participant + Language Model Tool

### 🎯 **Test Environment**
- **VS Code**: Must have GitHub Copilot extension enabled
- **Chat**: Open VS Code Copilot Chat panel
- **Extension**: Redshift Copilot Tool v1.0.4 active

---

## 🧪 **TEST 1: Chat Participant (@redshift)**

### Step 1: Verify Chat Participant Registration
Open VS Code Copilot Chat and type:
```
@redshift help
```

**Expected Result:**
- ✅ @redshift should be recognized as a chat participant
- ✅ Should show help text with available commands
- ✅ Should display current session status

### Step 2: Test JDBC Setup
```
@redshift setup
```

**Expected Result:**
- ✅ Should show JDBC setup completion message
- ✅ Should install required Java components

### Step 3: Test Connection (Use Your Actual Credentials)
```
@redshift test host=your-cluster.redshift.amazonaws.com database=dev tenant=your-tenant-id client=your-client-id region=us-east-1
```

**Expected Result:**
- ✅ Should attempt OAuth authentication
- ✅ Browser should open for Azure AD login
- ✅ Should save connection parameters on success

### Step 4: Test Query Execution
```
@redshift query SELECT current_user, current_database();
```

**Expected Result:**
- ✅ Should execute query using saved connection
- ✅ Should return formatted results table
- ✅ Should show execution details

### Step 5: Test Schema Description
```
@redshift describe schema=public
```

**Expected Result:**
- ✅ Should show schema information
- ✅ Should list tables and columns
- ✅ Should use saved connection parameters

---

## 🧪 **TEST 2: Language Model Tool (Select Tools)**

### Step 1: Verify Tool Registration
1. Open VS Code Copilot Chat
2. Look for **"Select Tools"** button (usually near the chat input)
3. Click the "Select Tools" button

**Expected Result:**
- ✅ Should see a list of available tools
- ✅ **"redshift-database-tool"** should appear in the list
- ✅ Tool description should be visible

### Step 2: Test Natural Language Query
Instead of using @redshift directly, try natural language:
```
Can you help me connect to my Redshift database and show me the current user?
```

**Expected Result:**
- ✅ AI should recognize this as a database operation
- ✅ May automatically select the redshift-database-tool
- ✅ Should prompt for connection details or use saved session

### Step 3: Test Tool Selection
Manually select the redshift-database-tool and ask:
```
Show me the schema information for my Redshift database
```

**Expected Result:**
- ✅ Tool should be invoked automatically
- ✅ Should execute schema description operation
- ✅ Should return formatted results

---

## 🎯 **TEST 3: Session Management Integration**

### Verify Shared Session State
1. Use **Chat Participant** to test connection:
   ```
   @redshift test host=... database=... tenant=... client=... region=...
   ```

2. Then use **Language Model Tool** for a query:
   ```
   Use the redshift tool to show me current database information
   ```

**Expected Result:**
- ✅ Language Model Tool should use saved connection from Chat Participant
- ✅ No need to re-enter connection parameters
- ✅ Both methods share the same session state

---

## 📊 **Test Results Checklist**

### Chat Participant Tests
- [ ] `@redshift help` - Shows help and commands
- [ ] `@redshift setup` - JDBC setup works
- [ ] `@redshift test` - Connection test with OAuth
- [ ] `@redshift query` - SQL execution works
- [ ] `@redshift describe` - Schema information works
- [ ] `@redshift clear` - Session reset works

### Language Model Tool Tests  
- [ ] Tool appears in "Select Tools" button
- [ ] Tool description shows correctly
- [ ] Natural language triggers tool selection
- [ ] Manual tool selection works
- [ ] Tool executes operations successfully

### Session Management Tests
- [ ] Connection parameters saved after test
- [ ] Both methods use shared session
- [ ] No re-authentication needed between methods
- [ ] Session persists across different operation types

---

## 🚨 **Troubleshooting**

### If @redshift is not recognized:
1. Check extension is installed: `Extensions > Search for "Redshift"`
2. Restart VS Code
3. Check VS Code output panel for errors

### If "Select Tools" doesn't show redshift-database-tool:
1. Verify GitHub Copilot is active
2. Check package.json has `languageModelTools` contribution
3. Restart VS Code to refresh tool registrations

### If OAuth fails:
1. Check Azure AD configuration
2. Verify network connectivity
3. Check browser console for errors

---

## 🎉 **Success Criteria**

**✅ COMPLETE SUCCESS** if:
- Chat Participant responds to @redshift commands
- Language Model Tool appears in "Select Tools"
- Both methods can execute Redshift operations
- Session management works between both methods
- OAuth authentication succeeds
- SQL queries return proper results

---

## 📋 **Next Steps After Testing**

If tests pass:
- ✅ Extension is production-ready
- ✅ Document any findings
- ✅ Consider deployment to marketplace

If tests fail:
- 🔧 Debug specific failing components
- 🔧 Check VS Code output logs
- 🔧 Verify extension activation

---

**Ready to test! Open VS Code Copilot Chat and start with `@redshift help`** 🚀
