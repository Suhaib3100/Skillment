# Skillment API Documentation

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Backend REST API](#backend-rest-api)
4. [Frontend Components](#frontend-components)
5. [Shared Libraries](#shared-libraries)
6. [Services](#services)
7. [Types & Interfaces](#types--interfaces)
8. [Code Runner API](#code-runner-api)
9. [WebSocket Events](#websocket-events)
10. [Examples](#examples)

## Overview

Skillment is a comprehensive assessment platform built as a monorepo using pnpm workspaces. The architecture includes:

- **Backend**: Express.js API with Prisma ORM
- **Dashboard**: Next.js application for organizations
- **Candidate Panel**: Next.js application for candidates
- **Code Runner**: Real-time code execution service
- **Landing Pages**: Marketing websites

### Base URLs

- **Backend API**: `https://api.skillment.in/api`
- **Dashboard**: `https://{orgName}.skillment.in/dashboard`
- **Candidate Panel**: `https://candidate.skillment.in`
- **Code Runner**: WebSocket on port 5000

## Authentication

### JWT Token Authentication

All authenticated endpoints require a Bearer token in the Authorization header.

```typescript
headers: {
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json'
}
```

### Auth Endpoints

#### POST /auth/register

Register a new organization and admin user.

**Request Body:**
```typescript
interface RegisterRequest {
  email: string;              // Valid email address
  password: string;           // Minimum 8 characters
  firstName: string;          // Minimum 2 characters
  lastName: string;           // Minimum 2 characters
  phone: string;             // Minimum 8 characters
  gender: string;
  orgName: string;           // Alphanumeric + hyphens only
  orgType: string;
  orgSize: string;
  plan: 'free' | 'elite';
  termsAccepted: boolean;
  newsletterOptIn?: boolean;
  // For elite plan
  razorpaySubscriptionId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
}
```

**Response:**
```typescript
interface RegisterResponse {
  success: boolean;
  token: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    orgName: string;
    role: string;
  };
  organization: {
    id: string;
    name: string;
    plan: string;
  };
  redirectUrl: string;
}
```

**Example:**
```typescript
const response = await fetch('/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'admin@company.com',
    password: 'securePassword123',
    firstName: 'John',
    lastName: 'Doe',
    phone: '+1234567890',
    gender: 'male',
    orgName: 'company-tech',
    orgType: 'technology',
    orgSize: '50-100',
    plan: 'free',
    termsAccepted: true
  })
});
```

#### POST /auth/login

Authenticate user with organization.

**Request Body:**
```typescript
interface LoginRequest {
  email: string;
  password: string;
  organization: string;  // Organization name
}
```

#### GET /auth/verify

Verify JWT token validity.

**Response:**
```typescript
interface VerifyResponse {
  success: boolean;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
  };
  organization: {
    id: string;
    name: string;
    plan: string;
  };
}
```

#### POST /auth/logout

Invalidate current session.

#### POST /auth/candidate/login

Authenticate candidate for assessments.

**Request Body:**
```typescript
interface CandidateLoginRequest {
  email: string;
  password: string;
  assessmentId?: string;
}
```

### OTP Authentication

#### POST /auth/send-otp

Send OTP to email for verification.

#### POST /auth/verify-otp

Verify OTP code.

## Backend REST API

### Assessments API

#### GET /assessments

Get all assessments with optional filtering.

**Query Parameters:**
- `page?: number` - Page number for pagination
- `limit?: number` - Items per page
- `search?: string` - Search term
- `status?: string` - Filter by status
- `type?: string` - Filter by assessment type

**Response:**
```typescript
interface AssessmentsResponse {
  assessments: Assessment[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
```

#### POST /assessments

Create a new assessment.

**Request Body:**
```typescript
interface CreateAssessmentRequest {
  title: string;
  description?: string;
  type: 'coding' | 'mcq' | 'mixed';
  duration: number;  // in minutes
  questions: Question[];
  settings: {
    proctoringEnabled: boolean;
    randomizeQuestions: boolean;
    showResults: boolean;
  };
}
```

#### GET /assessments/:id

Get assessment details by ID.

#### PUT /assessments/:id

Update assessment.

#### DELETE /assessments/:id

Delete assessment.

#### GET /assessments/stats

Get assessment statistics.

**Response:**
```typescript
interface AssessmentStats {
  total: number;
  active: number;
  completed: number;
  drafts: number;
  averageScore: number;
  totalParticipants: number;
}
```

#### GET /assessments/:id/candidates

Get candidates assigned to assessment.

#### GET /assessments/:id/candidates/credentials

Get candidate credential status for assessment.

### Participants API

#### GET /participants

Get all participants with pagination and search.

**Query Parameters:**
- `page?: number`
- `limit?: number`
- `search?: string`

#### POST /participants

Create new participant.

**Request Body:**
```typescript
interface CreateParticipantRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  tags?: string[];
  customFields?: Record<string, any>;
}
```

#### GET /participants/:id

Get participant by ID.

#### PUT /participants/:id

Update participant.

#### DELETE /participants/:id

Delete participant.

#### POST /participants/:id/assessments

Assign assessment to participant.

#### POST /participants/bulk

Bulk operations on participants.

**Request Body:**
```typescript
interface BulkParticipantRequest {
  action: 'delete' | 'assign' | 'invite';
  participantIds: string[];
  assessmentId?: string;  // For assign action
}
```

#### GET /participants/export

Export participants data.

### Organizations API

#### GET /organizations/validate/:orgName

Validate organization name availability.

#### GET /organizations/:orgName

Get organization details.

#### PUT /organizations/:orgName

Update organization.

#### POST /organizations/:orgName/logo

Upload organization logo.

### Team Management API

#### GET /team

Get team members.

#### POST /team

Invite team member.

**Request Body:**
```typescript
interface InviteTeamMemberRequest {
  email: string;
  firstName?: string;
  lastName?: string;
  role: 'admin' | 'manager' | 'viewer';
  permissions: string[];
}
```

#### PUT /team/:id

Update team member.

#### DELETE /team/:id

Remove team member.

#### GET /team/invitation/:id

Get invitation details.

#### POST /team/accept-invitation

Accept team invitation.

### Questions API

#### GET /assessments/:assessmentId/questions

Get questions for assessment.

#### POST /assessments/:assessmentId/questions

Add question to assessment.

**Request Body:**
```typescript
interface CreateQuestionRequest {
  type: 'coding' | 'mcq' | 'text';
  question: string;
  explanation?: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  marks: number;
  timeLimit?: number;
  
  // For MCQ questions
  options?: {
    text: string;
    isCorrect: boolean;
  }[];
  
  // For coding questions
  starterCode?: Record<string, string>;
  testCases?: {
    input: string;
    expectedOutput: string;
    isVisible: boolean;
  }[];
  constraints?: string[];
}
```

#### PUT /questions/:id

Update question.

#### DELETE /questions/:id

Delete question.

### Email API

#### GET /email/templates

Get email templates.

#### POST /email/templates

Create email template.

#### PUT /email/templates/:id

Update email template.

#### DELETE /email/templates/:id

Delete email template.

#### POST /email/send

Send email.

**Request Body:**
```typescript
interface SendEmailRequest {
  to: string | string[];
  subject: string;
  template?: string;
  templateData?: Record<string, any>;
  html?: string;
  text?: string;
}
```

#### POST /email/send-credentials

Send candidate credentials.

#### GET /email/logs

Get email logs.

#### GET /email/metrics

Get email metrics.

### Attempts API

#### POST /assessments/:assessmentId/assign

Assign assessment to candidates.

#### POST /assessments/:assessmentId/attempt

Start assessment attempt.

#### POST /attempts/:attemptId/submit

Submit assessment attempt.

#### GET /attempts/:attemptId

Get attempt details.

### Proctoring API

#### POST /proctoring/event

Log proctoring event.

**Request Body:**
```typescript
interface ProctoringEventRequest {
  type: 'tab_switch' | 'fullscreen_exit' | 'face_detection' | 'audio_violation';
  timestamp: string;
  candidateId: string;
  attemptId: string;
  data?: Record<string, any>;
}
```

#### POST /proctoring/media

Upload proctoring media (screenshots, video/audio).

### Billing API

#### GET /billing

Get billing data.

#### POST /billing/create-subscription

Create Razorpay subscription.

#### POST /billing/upgrade

Upgrade subscription.

#### GET /billing/subscription/status

Get subscription status.

#### POST /billing/subscription/cancel

Cancel subscription.

## Frontend Components

### Dashboard Components

#### DashboardHeader

Main header component with user menu and search.

**Props:**
```typescript
interface DashboardHeaderProps {
  // No props - uses global state
}
```

**Usage:**
```tsx
import { DashboardHeader } from '@/components/dashboard-header';

<DashboardHeader />
```

#### DashboardSidebar

Navigation sidebar with menu items.

**Props:**
```typescript
interface DashboardSidebarProps {
  onCollapse?: (collapsed: boolean) => void;
}
```

**Usage:**
```tsx
import { DashboardSidebar } from '@/components/dashboard-sidebar';

<DashboardSidebar onCollapse={(collapsed) => console.log(collapsed)} />
```

#### DashboardContent

Main content area with user-specific dashboard.

**Props:**
```typescript
interface DashboardContentProps {
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
  };
}
```

#### AssessmentsPage

Assessment management interface.

**Props:**
```typescript
interface AssessmentsPageProps {
  // No props - manages internal state
}
```

**Features:**
- Create, edit, delete assessments
- Search and filter
- Bulk operations
- Export functionality

#### ParticipantsPage

Participant management interface.

**Props:**
```typescript
interface ParticipantsPageProps {
  // No props - manages internal state
}
```

#### CreateAssessmentWizard

Modal wizard for creating assessments.

**Props:**
```typescript
interface CreateAssessmentWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}
```

#### MCQQuestionBuilder

Component for building MCQ questions.

**Props:**
```typescript
interface MCQQuestionBuilderProps {
  onAddQuestion: (question: Question) => void;
}
```

#### CodingQuestionBuilder

Component for building coding questions.

**Props:**
```typescript
interface CodingQuestionBuilderProps {
  onAddQuestion: (question: Question) => void;
}
```

### Candidate Panel Components

#### CodingExam

Main coding exam interface with Monaco editor.

**Props:**
```typescript
interface CodingExamProps {
  candidateData: any;
  systemStatus?: any;
  assessment: any;
  onComplete?: (results: any) => void;
}
```

**Features:**
- Monaco code editor with syntax highlighting
- Multiple language support (JavaScript, Python, Java, C++)
- Real-time code execution
- Test case validation
- Advanced proctoring (fullscreen, tab switching, face detection)
- Violation tracking and auto-submission

#### ProctoredExam

Exam wrapper with proctoring features.

**Props:**
```typescript
interface ProctoredExamProps {
  candidateData: any;
  assessment: any;
  onComplete?: (results: any) => void;
}
```

#### SystemChecks

Pre-exam system requirements checker.

**Props:**
```typescript
interface SystemChecksProps {
  onComplete: (status: SystemStatus) => void;
}
```

#### CandidateLogin

Candidate authentication interface.

**Props:**
```typescript
interface CandidateLoginProps {
  assessmentId?: string;
  onSuccess: (candidateData: any) => void;
}
```

### UI Components

#### Button

Customizable button component with variants.

**Props:**
```typescript
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  asChild?: boolean;
}
```

**Usage:**
```tsx
import { Button } from '@/components/ui/button';

<Button variant="outline" size="lg">
  Click me
</Button>
```

#### Badge

Status and category indicator component.

**Props:**
```typescript
interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline';
}
```

#### Modal/Dialog Components

Reusable modal components for various purposes.

**CustomDialog Props:**
```typescript
interface CustomDialogProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  className?: string;
}
```

## Shared Libraries

### API Client Library

#### apiCall

Generic API call function with authentication.

**Function Signature:**
```typescript
async function apiCall(
  endpoint: string, 
  options: RequestInit = {}
): Promise<any>
```

**Usage:**
```typescript
import { apiCall } from '@/lib/api';

const data = await apiCall('/assessments', {
  method: 'POST',
  body: JSON.stringify(assessmentData)
});
```

#### Convenience Methods

```typescript
// GET request
const apiGet = (endpoint: string) => Promise<any>

// POST request
const apiPost = (endpoint: string, data?: any) => Promise<any>

// PUT request
const apiPut = (endpoint: string, data?: any) => Promise<any>

// DELETE request
const apiDelete = (endpoint: string) => Promise<any>
```

### API Modules

#### participantsApi

```typescript
const participantsApi = {
  getAll: (params?: PaginationParams) => Promise<ParticipantsResponse>;
  getById: (id: string) => Promise<Participant>;
  create: (data: CreateParticipantRequest) => Promise<Participant>;
}
```

#### assessmentsApi

```typescript
const assessmentsApi = {
  getAll: (params?: AssessmentFilters) => Promise<AssessmentsResponse>;
  getById: (id: string) => Promise<Assessment>;
  create: (data: CreateAssessmentRequest) => Promise<Assessment>;
  update: (id: string, data: UpdateAssessmentRequest) => Promise<Assessment>;
  delete: (id: string) => Promise<void>;
  getStats: () => Promise<AssessmentStats>;
}
```

#### teamApi

```typescript
const teamApi = {
  getAll: (params?: TeamFilters) => Promise<TeamMembersResponse>;
  getById: (id: string) => Promise<TeamMember>;
  invite: (data: InviteTeamMemberRequest) => Promise<TeamMember>;
  update: (id: string, data: UpdateTeamMemberRequest) => Promise<TeamMember>;
  remove: (id: string) => Promise<void>;
}
```

### Authentication Utils

#### getAuthHeaders

Get authorization headers for API calls.

**Function Signature:**
```typescript
function getAuthHeaders(): { Authorization?: string }
```

#### logout

Clear authentication and redirect to login.

**Function Signature:**
```typescript
async function logout(): Promise<void>
```

### Utility Functions

#### cn (Class Name utility)

Merge Tailwind CSS classes efficiently.

**Function Signature:**
```typescript
function cn(...inputs: ClassValue[]): string
```

**Usage:**
```tsx
import { cn } from '@/lib/utils';

<div className={cn(
  'base-class',
  isActive && 'active-class',
  'conditional-class'
)} />
```

## Services

### Email Service

Comprehensive email service for notifications and communications.

#### sendWelcomeEmail

Send welcome email to new users.

**Function Signature:**
```typescript
async function sendWelcomeEmail(
  data: UserRegistrationData
): Promise<boolean>
```

**Parameters:**
```typescript
interface UserRegistrationData {
  email: string;
  firstName: string;
  lastName: string;
  organizationName: string;
  loginUrl: string;
  plan: string;
}
```

#### sendTeamInvitation

Send invitation email to team members.

**Function Signature:**
```typescript
async function sendTeamInvitation(
  data: TeamInvitationData
): Promise<boolean>
```

#### sendCandidateCredentialEmail

Send assessment credentials to candidates.

**Function Signature:**
```typescript
async function sendCandidateCredentialEmail(
  candidate: {
    id: string;
    name: string;
    email: string;
    assessmentId?: string;
  },
  password?: string
): Promise<string>
```

#### sendOtpEmail

Send OTP for verification.

**Function Signature:**
```typescript
async function sendOtpEmail(
  email: string, 
  otp: string
): Promise<boolean>
```

### OTP Service

One-time password generation and verification.

#### generateOtp

Generate 6-digit OTP.

#### verifyOtp

Verify OTP against stored value.

#### cleanupExpiredOtps

Remove expired OTP records.

## Types & Interfaces

### Core Types

#### Assessment

```typescript
interface Assessment {
  id: string;
  title: string;
  description?: string;
  type: 'coding' | 'mcq' | 'mixed';
  duration: number;
  status: 'draft' | 'active' | 'completed' | 'archived';
  questions: Question[];
  settings: AssessmentSettings;
  createdAt: Date;
  updatedAt: Date;
  organizationId: string;
}
```

#### Question

```typescript
interface Question {
  id: string;
  type: 'coding' | 'mcq' | 'text';
  question: string;
  explanation?: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  marks: number;
  timeLimit?: number;
  
  // MCQ specific
  options?: MCQOption[];
  
  // Coding specific
  starterCode?: Record<string, string>;
  testCases?: TestCase[];
  constraints?: string[];
}
```

#### Participant

```typescript
interface Participant {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  status: 'active' | 'inactive' | 'invited';
  tags?: string[];
  customFields?: Record<string, any>;
  createdAt: Date;
  organizationId: string;
}
```

#### User

```typescript
interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'manager' | 'viewer';
  organizationId: string;
  createdAt: Date;
  lastLoginAt?: Date;
}
```

#### Organization

```typescript
interface Organization {
  id: string;
  name: string;
  type: string;
  size: string;
  plan: 'free' | 'elite';
  logo?: string;
  settings: OrganizationSettings;
  createdAt: Date;
}
```

### Request/Response Types

#### PaginationParams

```typescript
interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
}
```

#### ApiResponse

```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
```

## Code Runner API

Real-time code execution service using WebSocket connections.

### WebSocket Events

#### Client to Server Events

##### run_code

Execute code in specified language.

**Event Data:**
```typescript
interface RunCodeEvent {
  language: 'python' | 'java' | 'javascript' | 'cpp';
  code: string;
  input?: string;
}
```

**Usage:**
```typescript
socket.emit('run_code', {
  language: 'python',
  code: 'print("Hello, World!")',
  input: ''
});
```

##### input

Send input to running program.

**Event Data:**
```typescript
interface InputEvent {
  data: string;
}
```

#### Server to Client Events

##### output

Program output or error messages.

**Event Data:**
```typescript
interface OutputEvent {
  type: 'stdout' | 'stderr' | 'error' | 'clear';
  data: string;
}
```

##### execution_end

Indicates program execution completed.

### Supported Languages

#### Python
- Interactive execution with input support
- Standard library available
- Real-time output streaming

#### Java
- Automatic compilation and execution
- Class name detection
- Error handling for compilation issues

#### JavaScript (Node.js)
- ES6+ features supported
- Console output capture
- Async/await support

#### C++
- GCC compiler
- Standard library available
- Compilation and runtime error handling

### Usage Example

```typescript
import { io } from 'socket.io-client';

const socket = io('ws://localhost:5000');

socket.on('connect', () => {
  console.log('Connected to code runner');
});

socket.on('output', (data) => {
  if (data.type === 'clear') {
    // Clear console
  } else {
    console.log(`${data.type}: ${data.data}`);
  }
});

socket.on('execution_end', () => {
  console.log('Execution completed');
});

// Run Python code
socket.emit('run_code', {
  language: 'python',
  code: `
name = input("Enter your name: ")
print(f"Hello, {name}!")
  `,
  input: 'John'
});
```

## WebSocket Events

### Proctoring Events

Real-time proctoring monitoring for candidates.

#### sendProctoringEvent

Send proctoring violation or monitoring event.

**Function Signature:**
```typescript
function sendProctoringEvent(
  type: string,
  data: Record<string, any>,
  candidateId: string
): Promise<void>
```

**Event Types:**
- `tab_switch` - Tab switching detected
- `fullscreen_exit` - Fullscreen mode exited
- `window_blur` - Window lost focus
- `face_detection` - Multiple faces or no face detected
- `audio_violation` - Suspicious audio activity
- `keyboard_violation` - Blocked keyboard shortcut
- `mouse_violation` - Mouse activity outside exam area

**Usage:**
```typescript
import { sendProctoringEvent } from '@/lib/proctoring';

// Report tab switch violation
await sendProctoringEvent('tab_switch', {
  reason: 'Tab became hidden',
  timestamp: new Date().toISOString()
}, candidateId);
```

## Examples

### Complete Assessment Creation

```typescript
import { assessmentsApi } from '@/lib/api';

const createCodingAssessment = async () => {
  const assessment = await assessmentsApi.create({
    title: 'Full Stack Developer Assessment',
    description: 'Comprehensive coding assessment for full stack developers',
    type: 'coding',
    duration: 120, // 2 hours
    questions: [
      {
        type: 'coding',
        question: 'Implement a function to find the longest palindromic substring',
        difficulty: 'Medium',
        marks: 25,
        timeLimit: 30,
        starterCode: {
          javascript: 'function longestPalindrome(s) {\n  // Your code here\n}',
          python: 'def longest_palindrome(s):\n    # Your code here\n    pass',
          java: 'public class Solution {\n    public String longestPalindrome(String s) {\n        // Your code here\n    }\n}',
          cpp: '#include <string>\nusing namespace std;\n\nstring longestPalindrome(string s) {\n    // Your code here\n}'
        },
        testCases: [
          {
            input: '"babad"',
            expectedOutput: '"bab"',
            isVisible: true
          },
          {
            input: '"cbbd"',
            expectedOutput: '"bb"',
            isVisible: true
          },
          {
            input: '"racecar"',
            expectedOutput: '"racecar"',
            isVisible: false
          }
        ],
        constraints: [
          '1 <= s.length <= 1000',
          's consists of only digits and English letters'
        ]
      }
    ],
    settings: {
      proctoringEnabled: true,
      randomizeQuestions: false,
      showResults: false
    }
  });

  console.log('Assessment created:', assessment);
  return assessment;
};
```

### Participant Management

```typescript
import { participantsApi } from '@/lib/api';

const manageParticipants = async () => {
  // Create participants
  const participants = await Promise.all([
    participantsApi.create({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@company.com',
      tags: ['frontend', 'react']
    }),
    participantsApi.create({
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane.smith@company.com',
      tags: ['backend', 'python']
    })
  ]);

  // Get all participants with pagination
  const allParticipants = await participantsApi.getAll({
    page: 1,
    limit: 10,
    search: 'john'
  });

  console.log('Participants:', allParticipants);
  return participants;
};
```

### Real-time Code Execution

```typescript
import { io } from 'socket.io-client';

class CodeRunner {
  private socket: Socket;
  private outputCallback: (output: string, type: string) => void;

  constructor(outputCallback: (output: string, type: string) => void) {
    this.outputCallback = outputCallback;
    this.socket = io('ws://localhost:5000');
    this.setupEventListeners();
  }

  private setupEventListeners() {
    this.socket.on('output', (data) => {
      if (data.type === 'clear') {
        this.outputCallback('', 'clear');
      } else {
        this.outputCallback(data.data, data.type);
      }
    });

    this.socket.on('execution_end', () => {
      this.outputCallback('--- Execution completed ---', 'info');
    });
  }

  runCode(language: string, code: string, input: string = '') {
    this.socket.emit('run_code', { language, code, input });
  }

  sendInput(input: string) {
    this.socket.emit('input', { data: input });
  }

  disconnect() {
    this.socket.disconnect();
  }
}

// Usage
const codeRunner = new CodeRunner((output, type) => {
  console.log(`[${type}]`, output);
});

codeRunner.runCode('python', `
import sys
print("Python version:", sys.version)
name = input("Enter your name: ")
print(f"Hello, {name}!")
`, 'Alice');
```

### Email Service Usage

```typescript
import { emailService } from '@/services/email.service';

const sendWelcomeFlow = async (userData) => {
  // Send welcome email to user
  const userEmailSent = await emailService.sendWelcomeEmail({
    email: userData.email,
    firstName: userData.firstName,
    lastName: userData.lastName,
    organizationName: userData.orgName,
    loginUrl: `https://${userData.orgName}.skillment.in/dashboard`,
    plan: userData.plan
  });

  // Send notification to admin
  const adminEmailSent = await emailService.sendUserRegistrationNotification(userData);

  console.log('Email results:', { userEmailSent, adminEmailSent });
};
```

### Advanced Proctoring Setup

```typescript
const setupAdvancedProctoring = () => {
  // Initialize camera and microphone
  navigator.mediaDevices.getUserMedia({
    video: { width: 1280, height: 720 },
    audio: true
  }).then(stream => {
    const videoElement = document.getElementById('proctoring-video');
    videoElement.srcObject = stream;

    // Setup face detection
    initializeFaceDetection(stream);
    
    // Setup audio monitoring
    initializeAudioMonitoring(stream);
    
    // Setup fullscreen enforcement
    document.documentElement.requestFullscreen();
    
    // Monitor for violations
    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement) {
        sendProctoringEvent('fullscreen_exit', {
          timestamp: new Date().toISOString()
        }, candidateId);
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        sendProctoringEvent('tab_switch', {
          timestamp: new Date().toISOString()
        }, candidateId);
      }
    });
  });
};
```

## Error Handling

### API Error Responses

All API endpoints return consistent error responses:

```typescript
interface ErrorResponse {
  error: string;
  code: string;
  details?: any;
}
```

### Common Error Codes

- `VALIDATION_ERROR` - Request validation failed
- `UNAUTHORIZED` - Authentication required
- `FORBIDDEN` - Insufficient permissions
- `NOT_FOUND` - Resource not found
- `CONFLICT` - Resource conflict (e.g., duplicate email)
- `RATE_LIMITED` - Too many requests
- `INTERNAL_ERROR` - Server error

### Error Handling Examples

```typescript
try {
  const assessment = await assessmentsApi.create(data);
} catch (error) {
  if (error.code === 'VALIDATION_ERROR') {
    // Handle validation errors
    console.error('Validation failed:', error.details);
  } else if (error.code === 'UNAUTHORIZED') {
    // Redirect to login
    window.location.href = '/auth/login';
  } else {
    // Handle other errors
    console.error('Operation failed:', error.message);
  }
}
```

## Rate Limiting

API endpoints are rate-limited to prevent abuse:

- **Authentication endpoints**: 5 requests per minute
- **General API**: 100 requests per minute per user
- **Code execution**: 10 executions per minute per candidate
- **File uploads**: 5 uploads per minute

Rate limit headers are included in responses:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

## Security Considerations

### Data Protection
- All passwords are hashed using bcrypt
- JWT tokens expire after 7 days
- Session invalidation on logout
- HTTPS enforced in production

### Proctoring Security
- Camera and microphone access required
- Fullscreen mode enforcement
- Tab switching detection
- Keyboard shortcut blocking
- Right-click context menu disabled

### API Security
- Authentication required for protected endpoints
- Organization-based access control
- Input validation using Zod schemas
- SQL injection prevention via Prisma ORM
- XSS protection with sanitized outputs

---

*This documentation covers all public APIs, functions, and components in the Skillment platform. For additional support or questions, please contact the development team.*