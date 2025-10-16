#!/usr/bin/env node

/**
 * Revenue Engine MCP Server
 * Connects Claude Desktop to Google Sheets + Gmail
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import fs from 'fs';

// Your Apps Script Web App URL
const API_URL = "https://script.google.com/macros/s/AKfycbyfDW3tuiORSSO2Yh5OiD8XJjubjjMeSe37D6bZ2ievCFqMbiLjmnk9SUr0n1JUu7vXgw/exec";

// Debug logging to file
const LOG_FILE = 'C:\\Users\\Node1\\revenue-engine-mcp\\debug.log';

function debugLog(message) {
  try {
    const timestamp = new Date().toISOString();
    fs.appendFileSync(LOG_FILE, `[${timestamp}] ${message}\n`);
  } catch (e) {
    console.error('Failed to write to log file:', e);
  }
}

// Helper function to call the API
async function callAPI(action, data = {}) {
  debugLog('=== API CALL START ===');
  debugLog(`Action: ${action}`);
  debugLog(`Data: ${JSON.stringify(data)}`);
  
  try {
    // Build form-encoded body for POST
    const formData = new URLSearchParams();
    formData.append('action', action);
    
    // Add all data fields to form
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined && value !== null) {
        formData.append(key, value.toString());
      }
    }
    
    const formString = formData.toString();
    debugLog(`FormData: ${formString}`);
    debugLog(`API_URL: ${API_URL}`);
    
    // Use POST with proper content type
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formString
    });
    
    debugLog(`Response status: ${response.status}`);
    debugLog(`Response ok: ${response.ok}`);
    
    if (!response.ok) {
      debugLog(`Response not OK: ${response.status} ${response.statusText}`);
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }
    
    const text = await response.text();
    debugLog(`Response text length: ${text.length}`);
    debugLog(`Response text: ${text}`);
    
    if (!text) {
      debugLog('ERROR: Empty response from API');
      throw new Error('Empty response from API');
    }
    
    const parsed = JSON.parse(text);
    debugLog(`Parsed successfully: ${JSON.stringify(parsed)}`);
    debugLog('=== API CALL END ===');
    return parsed;
    
  } catch (error) {
    debugLog(`ERROR in callAPI: ${error.message}`);
    debugLog(`ERROR stack: ${error.stack}`);
    throw error;
  }
}

// Create MCP server
const server = new Server(
  {
    name: "revenue-engine",
    version: "1.1.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Define all tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "get_dashboard",
        description: "Get current revenue dashboard with all key metrics",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "get_pipeline",
        description: "Get all leads in the pipeline",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "get_upcoming_meetings",
        description: "Get upcoming meetings from Google Calendar (next 7 days)",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "add_lead",
        description: "Add a new lead to the pipeline",
        inputSchema: {
          type: "object",
          properties: {
            companyName: { type: "string", description: "Company name" },
            contactName: { type: "string", description: "Contact person name" },
            contactEmail: { type: "string", description: "Contact email" },
            contactPhone: { type: "string", description: "Contact phone" },
            industry: { type: "string", description: "Industry/sector" },
            source: { 
              type: "string", 
              description: "Lead source",
              enum: ["Upwork", "LinkedIn", "Cold Email", "Referral", "Website", "Other"]
            },
            estimatedValue: { type: "number", description: "Estimated project value" },
            servicesInterestedIn: { type: "string", description: "Services interested in" },
            notes: { type: "string", description: "Additional notes" },
          },
          required: ["companyName"],
        },
      },
      {
        name: "update_lead",
        description: "Update an existing lead",
        inputSchema: {
          type: "object",
          properties: {
            leadId: { type: "number", description: "Lead ID to update" },
            status: { 
              type: "string", 
              enum: ["New", "Contacted", "Call Booked", "Proposal Sent", "Closed", "Lost"]
            },
            estimatedValue: { type: "number" },
            notes: { type: "string" },
            nextAction: { type: "string" },
            nextActionDate: { type: "string", description: "YYYY-MM-DD" },
          },
          required: ["leadId"],
        },
      },
      {
        name: "log_outreach",
        description: "Log an outreach activity",
        inputSchema: {
          type: "object",
          properties: {
            leadId: { type: "number" },
            companyName: { type: "string" },
            channel: { 
              type: "string", 
              enum: ["Cold Email", "LinkedIn", "Upwork", "Phone", "Gmail", "Other"]
            },
            templateUsed: { type: "string" },
            templateId: { type: "number" },
            responseReceived: { type: "string", enum: ["Yes", "No"] },
            responseType: { 
              type: "string", 
              enum: ["Interested", "Not Interested", "Question", "Meeting Booked", "No Response"]
            },
            notes: { type: "string" },
          },
          required: ["companyName", "channel"],
        },
      },
      {
        name: "add_revenue",
        description: "Add a closed deal",
        inputSchema: {
          type: "object",
          properties: {
            clientName: { type: "string" },
            leadId: { type: "number" },
            serviceType: { 
              type: "string", 
              enum: ["Website", "Automation", "SaaS Consulting", "Combined", "Other"]
            },
            projectDescription: { type: "string" },
            contractValue: { type: "number" },
            status: { 
              type: "string", 
              enum: ["Proposed", "Accepted", "In Progress", "Delivered", "Paid"]
            },
            paymentReceived: { type: "number" },
            notes: { type: "string" },
          },
          required: ["clientName", "contractValue"],
        },
      },
      {
        name: "add_task",
        description: "Add a new task",
        inputSchema: {
          type: "object",
          properties: {
            taskDescription: { type: "string" },
            priority: { type: "string", enum: ["High", "Medium", "Low"] },
            dueDate: { type: "string", description: "YYYY-MM-DD" },
            relatedTo: { type: "string" },
            estimatedHours: { type: "number" },
            notes: { type: "string" },
          },
          required: ["taskDescription"],
        },
      },
      {
        name: "get_tasks",
        description: "Get all tasks",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "update_task",
        description: "Update a task",
        inputSchema: {
          type: "object",
          properties: {
            taskId: { type: "number" },
            status: { type: "string", enum: ["To Do", "In Progress", "Completed", "Blocked"] },
            actualHours: { type: "number" },
            notes: { type: "string" },
          },
          required: ["taskId"],
        },
      },
      {
        name: "get_templates",
        description: "Get message templates with performance metrics",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "log_daily_metrics",
        description: "Log daily activity metrics",
        inputSchema: {
          type: "object",
          properties: {
            date: { type: "string", description: "YYYY-MM-DD" },
            outreachAttempts: { type: "number" },
            responses: { type: "number" },
            callsBooked: { type: "number" },
            proposalsSent: { type: "number" },
            dealsClosed: { type: "number" },
            revenueClosed: { type: "number" },
          },
        },
      },
      {
        name: "get_metrics",
        description: "Get recent daily metrics (last 7 days)",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      
      // NEW: Gmail tools
      {
        name: "search_gmail",
        description: "Search Gmail inbox. Use Gmail search syntax like 'from:email@example.com' or 'is:unread' or 'subject:proposal'",
        inputSchema: {
          type: "object",
          properties: {
            query: { 
              type: "string", 
              description: "Gmail search query (default: 'is:unread')"
            },
            maxResults: { 
              type: "number", 
              description: "Max results (default: 25, max: 100)" 
            }
          }
        }
      },
      {
        name: "send_email",
        description: "Send an email via Gmail. ALWAYS get user approval before calling this.",
        inputSchema: {
          type: "object",
          properties: {
            to: { type: "string", description: "Recipient email address" },
            subject: { type: "string", description: "Email subject line" },
            body: { type: "string", description: "Email body content" }
          },
          required: ["to", "subject", "body"]
        }
      },
      {
        name: "check_new_leads",
        description: "Check for new leads added in last 24 hours that need welcome emails",
        inputSchema: {
          type: "object",
          properties: {}
        }
      }
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    let result;

    switch (name) {
      // Existing tools
      case "get_dashboard":
        result = await callAPI("getDashboard");
        break;

      case "get_pipeline":
        result = await callAPI("getPipeline");
        break;

      case "get_upcoming_meetings":
        result = await callAPI("getUpcomingMeetings");
        break;

      case "add_lead":
        result = await callAPI("addLead", args);
        break;

      case "update_lead":
        result = await callAPI("updateLead", args);
        break;

      case "log_outreach":
        result = await callAPI("logOutreach", args);
        break;

      case "add_revenue":
        result = await callAPI("addRevenue", args);
        break;

      case "add_task":
        result = await callAPI("addTask", args);
        break;

      case "get_tasks":
        result = await callAPI("getTasks");
        break;

      case "update_task":
        result = await callAPI("updateTask", args);
        break;

      case "get_templates":
        result = await callAPI("getTemplates");
        break;

      case "log_daily_metrics":
        result = await callAPI("logMetric", args);
        break;

      case "get_metrics":
        result = await callAPI("getMetrics");
        break;

      // NEW: Gmail tools
      case "search_gmail":
        result = await callAPI("searchGmail", args);
        break;

      case "send_email":
        result = await callAPI("sendEmail", args);
        break;

      case "check_new_leads":
        result = await callAPI("checkNewLeads");
        break;

      default:
        throw new Error(`Unknown tool: ${name}`);
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Error: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Revenue Engine MCP Server v1.1.0 running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});