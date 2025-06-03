# 🧪 TESTING CHECKLIST - Redshift Copilot Tool v1.0.5

## ⚡ QUICK START TESTING

### Step 1: Check Extension Status
Run this command in terminal:
```bash
code --list-extensions | findstr redshift
```
✅ **Expected**: `redshift-team.vscode-redshift-copilot-tool`

### Step 2: Check Extension Host Output
1. Open VS Code
2. Go to **View > Output** (`Ctrl+Shift+U`)
3. Select **Extension Host** from dropdown
4. Look for these messages:
   - `✅ Redshift Chat Participant registered`
   - `✅ Redshift Language Model Tool registered for Copilot Chat tools`

### Step 3: Test Chat Participant
1. Open Copilot Chat (`Ctrl+Alt+I` or View > Open Chat)
2. Type `@redshift` and press space
3. Verify it shows autocomplete suggestions
4. Test commands:
   ```
   @redshift help
   @redshift status
   @redshift setup
   ```

### Step 4: Test Language Model Tool
1. In Copilot Chat, look for **"Select Tools"** button
2. Click the button
3. Look for **"redshift-database-tool"** in the list
4. Verify tool description appears

### Step 5: Developer Console Test
1. Help > Toggle Developer Tools
2. Go to Console tab
3. Copy and paste content from `test-lm-tool-registration.js`
4. Look for "🎯 ✅ REDSHIFT TOOL FOUND!" message

---

## 📋 DETAILED TEST RESULTS

### TEST 1: Extension Installation ✅/❌
- [ ] Extension appears in `--list-extensions`
- [ ] Version shows 1.0.5
- [ ] No installation errors

### TEST 2: Extension Activation ✅/❌
- [ ] Extension Host shows activation message
- [ ] Chat Participant registration message appears
- [ ] Language Model Tool registration message appears
- [ ] No error messages in Extension Host output

### TEST 3: Chat Participant (@redshift) ✅/❌
- [ ] `@redshift` appears in autocomplete
- [ ] `@redshift help` shows command list
- [ ] `@redshift status` shows connection status
- [ ] `@redshift setup` shows setup instructions
- [ ] Error handling works gracefully

### TEST 4: Language Model Tool ✅/❌
- [ ] "Select Tools" button visible in Copilot Chat
- [ ] "redshift-database-tool" appears in tool list
- [ ] Tool description is correct
- [ ] Tool can be selected
- [ ] Tool invocation works

### TEST 5: Developer Verification ✅/❌
- [ ] VS Code LM API available
- [ ] Tools array contains redshift-database-tool
- [ ] Tool has correct name, description, tags
- [ ] Input schema is properly defined

---

## 🚨 TROUBLESHOOTING

### If Extension Host shows errors:
1. **"Tool not contributed" error**:
   - Check VS Code version ≥ 1.85.0
   - Reload window (`Ctrl+Shift+P` → "Developer: Reload Window")

2. **TypeScript compilation errors**:
   - Run: `npm run compile`
   - Check for syntax errors

3. **Registration failures**:
   - Reinstall extension: `code --install-extension vscode-redshift-copilot-tool-1.0.5.vsix --force`

### If Chat Participant doesn't work:
1. Check GitHub Copilot extension is installed and authenticated
2. Verify Copilot Chat is accessible
3. Try restarting VS Code

### If Language Model Tool doesn't appear:
1. Verify VS Code version ≥ 1.85.0 (Language Model Tools are new)
2. Check if GitHub Copilot supports tool selection in your version
3. Restart VS Code and check Extension Host output

---

## ✅ SUCCESS CRITERIA

**COMPLETE SUCCESS** when all these work:
1. ✅ Extension installs without errors
2. ✅ Extension Host shows both registration messages
3. ✅ `@redshift` commands work in Copilot Chat
4. ✅ "redshift-database-tool" appears in "Select Tools"
5. ✅ Developer Console confirms tool registration

**Ready for production when all tests pass!** 🚀
