# 🧪 DUAL FUNCTIONALITY TEST GUIDE
**Redshift Copilot Tool v1.0.5 - Language Model Tool Registration Fix**

## 🎯 TEST OBJECTIVES

Verify that both Copilot integration modes work correctly after fixing the Language Model Tool registration error:

1. **✅ Chat Participant** - `@redshift` commands in Copilot Chat
2. **🔧 Language Model Tool** - Available in "Select Tools" button in Copilot Chat

---

## 🚀 PRE-TEST SETUP

### 1. Extension Status Check
```bash
# Verify extension is installed
code --list-extensions | findstr redshift
```
Expected: `redshift-team.vscode-redshift-copilot-tool`

### 2. VS Code Requirements
- **VS Code Version**: 1.85.0+ (required for Language Model Tools)
- **GitHub Copilot Extension**: Installed and authenticated
- **Extension Version**: 1.0.5 with all fixes

### 3. Check Extension Host Output
1. Open **Output** panel (`Ctrl+Shift+U`)
2. Select **Extension Host** from dropdown
3. Look for registration messages:
   - `✅ Redshift Chat Participant registered`
   - `✅ Redshift Language Model Tool registered for Copilot Chat tools`

---

## 🧪 TEST PLAN

### TEST 1: Chat Participant (@redshift) ✅

**Objective**: Verify `@redshift` participant works in Copilot Chat

**Steps**:
1. Open Copilot Chat (`Ctrl+Alt+I`)
2. Type `@redshift` and verify it appears in autocomplete
3. Test basic commands:
   ```
   @redshift help
   @redshift status
   @redshift setup
   ```

**Expected Results**:
- `@redshift` autocompletes correctly
- Help command shows available actions
- Status shows connection state
- Setup command explains JDBC setup

**Success Criteria**: ✅ All commands respond appropriately

---

### TEST 2: Language Model Tool (Select Tools) 🔧

**Objective**: Verify tool appears in "Select Tools" button

**Steps**:
1. Open Copilot Chat (`Ctrl+Alt+I`)
2. Look for **"Select Tools"** button in chat interface
3. Click "Select Tools" button
4. Verify **"redshift-database-tool"** appears in tool list
5. Select the tool and verify it can be invoked

**Expected Results**:
- "Select Tools" button is visible
- Tool list includes "redshift-database-tool"
- Tool description shows: "Execute SQL queries and manage Amazon Redshift databases with OAuth SSO authentication"
- Tool can be selected and invoked

**Success Criteria**: ✅ Tool appears and can be selected

---

### TEST 3: Tool Registration Verification 🔍

**Objective**: Programmatically verify tool registration

**Steps**:
1. Open VS Code Developer Console (`Help > Toggle Developer Tools`)
2. In Console tab, run:
   ```javascript
   // Check if Language Model Tools API is available
   console.log('LM Tools available:', !!vscode?.lm?.tools);
   
   // List all registered tools
   if (vscode?.lm?.tools) {
       console.log('Registered tools:', vscode.lm.tools.map(t => t.name));
   }
   ```

**Expected Results**:
- LM Tools API is available
- `redshift-database-tool` appears in registered tools list

**Success Criteria**: ✅ Tool is programmatically registered

---

### TEST 4: Session Management (Chat Participant) 💾

**Objective**: Verify enhanced session management works

**Steps**:
1. Test connection and session saving:
   ```
   @redshift test host=test-cluster.region.redshift.amazonaws.com database=testdb tenant=your-tenant client=your-client region=us-east-1
   ```
2. Verify session persistence:
   ```
   @redshift status
   @redshift query SELECT 1;
   ```

**Expected Results**:
- Connection parameters are saved after successful test
- Status shows saved connection details
- Query command works without re-specifying connection parameters

**Success Criteria**: ✅ Session management functions correctly

---

### TEST 5: Error Handling 🚨

**Objective**: Verify proper error handling and recovery

**Steps**:
1. Test invalid commands:
   ```
   @redshift invalid-action
   ```
2. Test missing parameters:
   ```
   @redshift test host=invalid
   ```

**Expected Results**:
- Clear error messages for invalid actions
- Helpful suggestions for missing parameters
- Graceful degradation without crashes

**Success Criteria**: ✅ Errors handled gracefully

---

## 🔍 DEBUGGING CHECKLIST

If tests fail, check these areas:

### Extension Host Errors
1. **Output > Extension Host** - Look for error messages
2. **Common Error**: "Tool 'redshift-database-tool' was not contributed"
   - **Fix**: Verify VS Code version ≥ 1.85.0
   - **Fix**: Check package.json `languageModelTools` contribution

### VS Code Version Issues
1. **Check Version**: `Help > About`
2. **Minimum Required**: 1.85.0
3. **Update**: Download latest VS Code if needed

### Extension Registration Issues
1. **Reload Window**: `Ctrl+Shift+P` → "Developer: Reload Window"
2. **Reinstall Extension**: Force reinstall .vsix file
3. **Check Logs**: Developer Tools Console for JavaScript errors

---

## 📊 TEST RESULTS TEMPLATE

Copy and fill out after testing:

```
## 🧪 TEST RESULTS - Redshift Copilot Tool v1.0.5

**Test Date**: ________________
**VS Code Version**: ________________
**Tester**: ________________

### Results Summary:
- [ ] TEST 1: Chat Participant (@redshift) - ✅/❌
- [ ] TEST 2: Language Model Tool (Select Tools) - ✅/❌  
- [ ] TEST 3: Tool Registration Verification - ✅/❌
- [ ] TEST 4: Session Management - ✅/❌
- [ ] TEST 5: Error Handling - ✅/❌

### Notes:
_Add any observations, issues, or recommendations here_

### Overall Status:
- [ ] ✅ PASS - Both functionalities working
- [ ] ⚠️ PARTIAL - One functionality working  
- [ ] ❌ FAIL - Issues found

### Next Steps:
_List any required fixes or improvements_
```

---

## 🎯 SUCCESS CRITERIA

**COMPLETE SUCCESS** requires:
1. ✅ Chat Participant responds to `@redshift` commands
2. ✅ Language Model Tool appears in "Select Tools" 
3. ✅ No registration errors in Extension Host output
4. ✅ Session management works for Chat Participant
5. ✅ Error handling is graceful and informative

**Ready for production deployment when all tests pass!** 🚀
