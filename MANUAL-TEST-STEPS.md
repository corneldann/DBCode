# 🧪 MANUAL TESTING INSTRUCTIONS

## Step 1: Restart VS Code 
Close VS Code completely and reopen it to get fresh activation logs.

## Step 2: Check Extension Host Output
1. Open VS Code in this workspace (`c:\Users\ct300299\DBCode`)
2. Go to **View > Output** (or `Ctrl+Shift+U`)
3. Select **Extension Host** from the dropdown
4. Look for these messages:
   ```
   ✅ Redshift Chat Participant registered
   ✅ Redshift Language Model Tool registered for Copilot Chat tools
   ```

## Step 3: Test Chat Participant
1. Open Copilot Chat: **View > Open Chat** (or `Ctrl+Alt+I`)
2. Type: `@redshift help`
3. Expected: Help message with available commands

## Step 4: Test Language Model Tool
1. In Copilot Chat, look for **"Select Tools"** button
2. Click it and look for **"redshift-database-tool"**
3. Expected: Tool appears in the list

## Step 5: Developer Console Test
1. **Help > Toggle Developer Tools**
2. Go to **Console** tab
3. Run this command:
```javascript
console.log('LM Tools:', vscode?.lm?.tools?.map(t => t.name) || 'Not available');
```
4. Expected: Array containing "redshift-database-tool"

---

## 🎯 SUCCESS INDICATORS

✅ **Extension Host shows both registration messages**
✅ **@redshift responds in Copilot Chat**  
✅ **"redshift-database-tool" appears in Select Tools**
✅ **Developer Console shows the tool in lm.tools array**

If any fail, check:
- VS Code version ≥ 1.85.0 ✅ (You have 1.100.2)
- GitHub Copilot extension installed ✅ 
- Extension installed correctly ✅ (`redshift-team.vscode-redshift-copilot-tool`)

---

Ready to test? **Restart VS Code now and follow the steps above!** 🚀
