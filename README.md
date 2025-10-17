# Revenue Engine MCP

A Model Context Protocol server that connects Claude AI to Google Sheets for revenue tracking, lead management, task management, Gmail, and Google Calendar integration.

## Features

- **Lead Pipeline Management** - Track leads from source to close
- **Revenue Tracking** - Monitor closed deals and payments
- **Task Management** - Organize work with priorities and due dates
- **Email Integration** - Search, read, and send Gmail messages
- **Calendar Integration** - View upcoming meetings
- **Knowledge Matrix** - Structured session documentation with automated time tracking
- **Bug Tracking** - Systematic bug tracking with UID system
- **File Operations** - Read, write, and edit local files
- **Command Execution** - Run git, npm, and clasp commands

## Quick Start

### Installation

```bash
cd revenue-engine-mcp
npm install
```

### Configuration

Add to your claude_desktop_config.json:

```json
{
  "mcpServers": {
    "revenue-engine": {
      "command": "node",
      "args": ["path/to/revenue-engine-mcp/index.js"]
    }
  }
}
```

### Setup Google Apps Script

1. Create a Google Apps Script project
2. Deploy as web app
3. Update API_URL in index.js with your deployment URL

### Restart Claude Desktop

Close and reopen Claude Desktop to load the MCP server.

## Documentation

- [Complete Specification](./SPEC.md) - Full system documentation
- [Bug Tracking System](./BUG-TRACKING-SYSTEM.md) - Bug tracking guidelines
- [Matrix Documentation Guide](./CLAUDE-NOTE-TAKING-INSTRUCTIONS.md) - How to document work
- [Matrix Format Spec](./MATRIX-NOTE-TAKING-INSTRUCTIONS.md) - Entry format standards

## Tools Overview

### Revenue & Pipeline
- get_dashboard - View revenue dashboard
- get_pipeline - View all leads
- add_lead - Add new lead
- update_lead - Update lead status
- add_revenue - Record closed deal

### Tasks
- add_task - Create new task
- get_tasks - View all tasks
- update_task - Update task status

### Email
- search_gmail - Search inbox
- get_email_content - Read full email
- send_email - Send email (requires approval)

### Calendar
- get_upcoming_meetings - View next 7 days

### Knowledge Matrix
- setup_matrix_sheet - Initialize Matrix
- write_matrix_entry - Log session work
- read_matrix_snapshot - Read entries
- query_matrix - Search Matrix
- matrix_daily_summary - Generate summary
- matrix_time_analysis - Analyze time spent

### File System
- read_file - Read file contents
- edit_file - Find and replace text
- write_file - Write entire file
- run_command - Execute shell commands

## Knowledge Matrix System

The Matrix is a structured documentation system that tracks:
- Bugs & Fixes (with UIDs like EMAIL-001)
- Features Added
- Testing Results
- Decisions & Direction
- Documentation Updates
- Next Session Goals

All entries include timestamps and time tracking for automated analysis.

## Bug Tracking

Uses structured UIDs: [CATEGORY]-[NUMBER]

Categories: EMAIL, DEPLOY, MATRIX, PIPELINE, CALENDAR, API, MCP, AUTH, DATA, PERF

Status: NEW → INVESTIGATING → IN PROGRESS → TESTING → FIXED

## Architecture

```
Claude AI
    ↓ (MCP Protocol)
MCP Server (Node.js)
    ↓
Apps Script Web App
    ↓
Google Services (Sheets, Gmail, Calendar)
```

## Requirements

- Node.js >= 18.0.0
- Google Account with Sheets, Gmail, Calendar access
- Claude Desktop

## Version

v1.7.0

## License

MIT
