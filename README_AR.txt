LOKA AI Bridge — MCP tools invocation test v0.1

الاختبار يستدعي الأدوات الأربع عبر عميل MCP محلي:
- get_task
- list_task_artifacts
- get_manifest
- submit_report

ثم يعيد جلب المهمة ويتحقق من وصول الحالة إلى report_ready دون اعتماد تلقائي.
كل ذلك على المهمة التجريبية demo-001 وفي ذاكرة العملية فقط.

التشغيل من Termux:
```bash
cp /sdcard/Download/LOKA_AI_Bridge_MCP_ToolsTest_v0.1.zip "$HOME/"
cd "$HOME/loka-ai-bridge"
unzip -o "$HOME/LOKA_AI_Bridge_MCP_ToolsTest_v0.1.zip" -d .
node tests/mcp-tools-test.js
```

لا يفتح الاختبار منفذ شبكة، ولا يستخدم الإنترنت، ولا يصل إلى ملفات LOKA Fusion.
