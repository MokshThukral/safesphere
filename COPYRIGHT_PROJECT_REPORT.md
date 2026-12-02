# COOP PROJECT REPORT

## ON

# SAFESPHERE

## Intelligent Neighbourhood Emergency Alert System

*(Community Emergency Response Platform)*

---

**Under the Guidance of**

Dr. Rajat Takkar, Chitkara University

**Submitted By**

| S. No. | Team Member | University ID |
|--------|-------------|---------------|
| 1 | Bhumi Arora | 2310990314 |
| 2 | Lakshay Aggarwal | 2310990807 |
| 3 | Moksh Thukral | 2310990825 |
| 4 | Khushi Jain | 2310991434 |

**PROJECT GROUP – 70**

**Batch – 2023**

DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING

CHITKARA UNIVERSITY INSTITUTE OF ENGINEERING AND TECHNOLOGY

CHITKARA UNIVERSITY, PUNJAB, INDIA

---

## ABSTRACT

Urban neighborhoods face recurring emergencies such as fires, thefts, road accidents and medical crises. In many situations, residents who are closest to an incident are not informed quickly because communication depends on informal messages, word of mouth or delayed updates. At the same time, nearby community members with relevant skills may remain unaware of an emergency and therefore unable to offer timely assistance.

SafeSphere – Intelligent Neighbourhood Emergency Alert System is a web-based community response platform designed to reduce this information gap. It enables residents to submit structured incident reports containing the incident category, severity, description and location. Once an incident is recorded, the system uses Socket.IO-based real-time communication to distribute alerts to connected users. An interactive map built with Leaflet provides a spatial view of reported incidents and helps residents understand nearby situations.

The platform also provides supporting modules, including an emergency contact directory for services such as police, fire and ambulance, a volunteer registry through which residents can share relevant skills, and a community feed for posting updates and coordinating assistance. Each incident has a dedicated detail view containing its status and response timeline. An administrative interface provides incident and user management functions along with summary analytics.

The application uses the MERN-oriented technology stack: React with the Next.js App Router for the frontend, Node.js and Express for backend services, MongoDB for persistent data storage, Socket.IO for real-time event communication, Leaflet for map visualisation and Tailwind CSS for interface styling. The backend exposes REST endpoints for application operations while the real-time layer distributes event updates to connected clients.

This report presents the project background, objectives, functional and non-functional requirements, system design, database structure, implementation approach, network and security considerations, testing plan, future enhancements and team contribution declaration.

---

## TABLE OF CONTENTS

| Chapter | Contents | Page |
|---------|----------|------|
| 1 | Introduction and Problem Statement | 4-5 |
| 2 | Goals, Objectives and Scope | 6 |
| 3 | Functional and Non-Functional Requirements | 7-8 |
| 4 | System Analysis and High-Level Design | 9-11 |
| 5 | Low-Level Design and Module Description | 12-13 |
| 6 | Database Design | 14 |
| 7 | Implementation and Technology Stack | 15 |
| 8 | Network Design, Security and Scalability | 16 |
| 9 | Conclusion and Future Scope | 17 |
| | References | 18 |
| | Appendix A – API Summary | 19 |

---

## CHAPTER 1: INTRODUCTION AND PROBLEM STATEMENT

### 1.1 Introduction

Urban neighbourhoods are dynamic environments in which emergencies can occur with little warning. Fires, accidents, thefts, medical incidents and other critical events require timely communication and coordinated action. Although emergency services remain the primary response authority, residents in the surrounding area can also play an important role by sharing accurate information, avoiding affected locations and offering appropriate assistance when it is safe to do so.

In many communities, incident information is distributed through informal channels. Messages may be delayed, lack a precise location or become difficult to distinguish from routine conversation. A resident may know that an incident has occurred but may not know its current status, whether help has been contacted or which nearby services are available. SafeSphere addresses these communication and coordination challenges through a centralised digital platform for neighbourhood incident reporting and community awareness.

### 1.2 Problem Statement

The central problem addressed by SafeSphere is the absence of a structured, real-time and location-aware communication mechanism through which residents can report local emergencies and receive relevant updates. Existing informal communication methods do not consistently provide a unified incident record, a shared geographic view, visibility into available community volunteers or a dedicated space for incident-related discussion.

### 1.3 Gaps in Existing Approaches

- Slow information propagation: Residents outside the immediate incident area may not receive information until it has been forwarded through informal channels.
- Fragmented incident information: Details such as incident type, location, severity and response status are often distributed across separate messages.
- Limited visibility of community skills: Residents with first-aid, medical, transport or other relevant skills may not be discoverable when assistance is needed.
- Difficulty locating emergency contacts: Users may need to search for service numbers during a stressful situation.
- Unstructured discussion: General-purpose group chats can mix urgent updates with unrelated messages, making incident information difficult to follow.
- Limited administrative overview: Community administrators may lack a consolidated view of incident categories, severity levels and response status.

### 1.4 Proposed Solution

SafeSphere provides a web application through which residents can submit structured incident reports. Each report includes descriptive information, a category, a severity level and location details. The backend processes the report, stores it in MongoDB and uses Socket.IO to notify connected clients. The frontend presents incident information through lists, detail pages and an interactive Leaflet map.

Additional modules support community coordination: residents can find emergency service contacts, register as volunteers with selected skills, publish community updates and view incident timelines. Administrative functions support monitoring and management of users and incidents.

### 1.5 Challenge–Feature Mapping

| Challenge | SafeSphere feature / response |
|-----------|-------------------------------|
| Delayed awareness | Socket.IO event notifications to connected application sessions. |
| Scattered incident details | Central incident records with category, severity, status and location. |
| Limited spatial awareness | Leaflet map with incident markers and detail pop-ups. |
| Low volunteer visibility | Volunteer registry with skill information and searchable profiles. |
| Hard-to-find emergency numbers | Categorised emergency contact directory with telephone links. |
| Unfocused community communication | Community feed with posts, comments, likes and optional incident association. |
| Limited administrative insight | Administrative views and summary statistics for incidents and users. |

### 1.6 Intended Users

- Residents: Report incidents, receive alerts, view the incident map and access emergency contacts.
- Community volunteers: Register skills and make their availability visible to the community.
- Administrators: Review incident information, manage users and monitor summary information.
- Community coordinators: Use incident-linked updates to support local communication and coordination.

---

## CHAPTER 2: GOALS, OBJECTIVES AND SCOPE

### 2.1 Project Goal

The goal of SafeSphere is to improve neighbourhood-level situational awareness by providing a common platform for reporting emergencies, sharing incident updates and making relevant community resources easier to discover. The system is intended to support communication and coordination; it does not replace official emergency services or guarantee that a user-submitted report is verified.

### 2.2 Specific Objectives

| No. | Objective | Description |
|-----|-----------|-------------|
| 1 | Structured incident reporting | Capture incident title, description, category, severity and location. |
| 2 | Real-time alerting | Notify connected users when a new incident or relevant update is published. |
| 3 | Location-based awareness | Display incidents on an interactive map using geographic coordinates. |
| 4 | Incident lifecycle tracking | Maintain incident status and a chronological record of updates. |
| 5 | Emergency contact access | Provide a categorised directory with direct telephone links. |
| 6 | Volunteer discovery | Allow residents to register relevant skills and view volunteer profiles. |
| 7 | Community coordination | Provide posts, comments and likes, with optional links to incidents. |
| 8 | Administrative monitoring | Provide management views and summary statistics. |
| 9 | Incident filtering | Allow users to narrow incident views by relevant attributes such as type, severity and status. |

### 2.3 Project Scope

The scope of the current project includes the web-based resident interface, backend REST services, real-time event communication, MongoDB persistence, map-based incident visualisation, volunteer and emergency contact modules, community interaction and administrative views.

The system is designed for neighbourhood-level information sharing. The project scope does not include dispatching official emergency responders, independently validating every report, guaranteeing delivery to disconnected devices, or replacing government emergency numbers and procedures.

### 2.4 Assumptions and Constraints

- Users have access to a supported web browser and an internet connection.
- Location information supplied by a user is assumed to be accurate enough for community awareness.
- Emergency contact information must be maintained and periodically checked by an authorised administrator.
- Use of personal information and precise location data requires appropriate access controls and clear user-facing privacy information.

---

## CHAPTER 3: FUNCTIONAL AND NON-FUNCTIONAL REQUIREMENTS

### 3.1 Functional Requirements

The functional requirements describe the main operations that SafeSphere must provide to its residents, volunteers and administrators. These requirements focus on incident reporting, real-time communication, location-based awareness and community coordination.

- **FR-01 – Incident Creation:** Residents can submit an incident with its title, description, category, severity and location.
- **FR-02 – Incident Listing:** The system retrieves and displays the available incident records.
- **FR-03 – Incident Filtering:** Users can filter incidents using attributes such as type, severity and status.
- **FR-04 – Incident Status Update:** The system supports the incident lifecycle: reported, verified, responding and resolved, subject to the user's role.
- **FR-05 – Incident Timeline:** The system maintains a chronological record of status changes and response updates.
- **FR-06 – Real-Time Alerts:** The system publishes alert events when a new incident is accepted and when supported incident updates occur.
- **FR-07 – Map Visualisation:** The system displays incident locations on an interactive map.
- **FR-08 – User Management:** The system allows user profiles to be created and retrieved.
- **FR-09 – Volunteer Registration:** Users can register as volunteers and record their selected skills.
- **FR-10 – Emergency Directory:** The system displays emergency contacts by service category and provides telephone links.
- **FR-11 – Community Feed:** Users can publish community posts and interact through likes and comments.
- **FR-12 – Incident Association:** A community post can be linked to a relevant incident.
- **FR-13 – Administration:** The system provides administrative views for incident and user management, along with summary statistics.
- **FR-14 – Health Endpoint:** The backend exposes a health endpoint for basic service availability checks.

### 3.2 Non-Functional Requirements

Non-functional requirements describe the quality standards expected from SafeSphere. They address how reliably, securely and efficiently the application should operate, rather than specifying an individual user action.

- **NFR-01 – Usability:** The interface should provide clear and consistent navigation, particularly for incident reporting and emergency contact access.
- **NFR-02 – Performance:** Common operations should respond within an acceptable time under the expected academic demonstration workload.
- **NFR-03 – Real-Time Responsiveness:** Connected clients should receive supported event updates without requiring repeated manual page refreshes.
- **NFR-04 – Reliability:** The application should handle invalid input and unavailable resources through clear and appropriate error responses.
- **NFR-05 – Maintainability:** Frontend pages, backend routes and data models should be organised into modular and understandable components.
- **NFR-06 – Data Integrity:** Required fields and supported values should be validated before records are stored.
- **NFR-07 – Security:** The system should restrict cross-origin access to configured origins and protect personal and location information.
- **NFR-08 – Compatibility:** The web interface should remain usable on commonly used modern desktop and mobile browsers.
- **NFR-09 – Scalability:** The architecture should allow the backend and real-time layer to be extended as connection and data volumes increase.
- **NFR-10 – Observability:** The backend should expose a health endpoint and record relevant application or connection events to support troubleshooting.

### 3.3 Input Validation and Error Handling

The backend should validate required fields and accepted values before processing a request. A malformed or incomplete request should return an appropriate client error, such as HTTP 400, with a concise explanation. A request for a resource that does not exist should return HTTP 404. Successful deletion operations may return HTTP 204 where that convention is used. Error responses should avoid exposing internal stack traces or secrets.

### 3.4 User Roles

| Role | Typical capabilities |
|------|---------------------|
| Resident | Submit incidents, view incident information, access contacts and participate in the community feed. |
| Volunteer | Resident capabilities plus a volunteer profile and skills information. |
| Administrator | Administrative incident and user management functions. |

---

## CHAPTER 4: SYSTEM ANALYSIS AND HIGH-LEVEL DESIGN

### 4.1 Architectural Overview

SafeSphere follows a client-server architecture. The Next.js frontend presents the user interface and communicates with the backend through two complementary channels. REST APIs handle request-response operations such as creating incidents, retrieving users and loading emergency contacts. Socket.IO provides event-based communication for real-time alerts and supported incident updates.

The backend is implemented using Node.js and Express. It coordinates request validation, application logic, database operations and event publication. MongoDB provides persistent document storage for the application's core entities. The frontend uses Leaflet to render geographic incident information.

### 4.2 Main System Components

| Component | Responsibility |
|-----------|---------------|
| Next.js / React frontend | Renders dashboard, incident list, incident details, live map, emergency directory, volunteer registry, community feed and admin pages. |
| Shared UI components | Provide common navigation, alert presentation and map integration. |
| REST API layer | Receives client requests, validates input and returns application data. |
| Application logic | Coordinates incident lifecycle operations, user and volunteer functions, community actions and administrative queries. |
| MongoDB database | Persists user, incident, emergency contact, community post and alert-related records. |
| Socket.IO layer | Maintains real-time client connections and distributes supported application events. |
| Leaflet map | Displays incident locations and associated map pop-ups. |

### 4.3 High-Level Design Figure

*[Insert High-Level Architecture Diagram]*

### 4.4 Data Flow Overview

1. A resident enters incident details through the frontend form.
2. The frontend sends the incident data to the backend through the incident API.
3. The backend validates the request and creates the incident record in MongoDB.
4. After successful creation, the backend publishes the corresponding real-time event through Socket.IO.
5. Connected clients receive the event and update the alert interface and relevant incident views.
6. The map interface displays the incident at the supplied geographic location when coordinates are available.

### 4.5 Sequence Diagram

*[Insert Sequence Diagram]*

---

## CHAPTER 5: LOW-LEVEL DESIGN AND MODULE DESCRIPTION

### 5.1 Frontend Module Structure

The frontend is organised around application routes and reusable components. Route-level pages represent the principal user workflows, while shared components provide common navigation, notification presentation and map rendering. A central API utility can encapsulate REST calls, and a shared Socket.IO client module can manage the application's real-time connection.

| Frontend module | Primary responsibility |
|----------------|----------------------|
| Dashboard | Summarises recent incident information and provides navigation to key functions. |
| Incident list | Displays incidents and supports filtering and navigation to detail pages. |
| Incident detail | Shows a selected incident's description, location, status and response timeline. |
| Live map | Plots incident locations and displays contextual information in map pop-ups. |
| Emergency contacts | Displays service contacts with category information and telephone links. |
| Volunteers | Displays volunteer profiles and skill information. |
| Community feed | Displays posts and supports publishing, liking and commenting. |
| Admin panel | Provides administrative summaries and management views. |

### 5.2 Backend Module Structure

| Backend module | Primary responsibility |
|---------------|----------------------|
| Incident routes | Create, retrieve, filter, update status and delete incident records. |
| User routes | Create and retrieve user profiles and manage volunteer registration. |
| Emergency contact routes | Retrieve and manage emergency service contact records. |
| Community routes | Create posts, record likes and append comments. |
| Admin routes | Provide summary statistics, administrative user operations and export functions where implemented. |
| Socket.IO service | Manage client connections and publish incident-related events. |
| Database/model layer | Define data structures and perform persistent MongoDB operations. |

### 5.3 Incident Reporting Workflow

The incident reporting workflow begins when a resident submits the incident form. The frontend collects the required fields and sends them to the incident API. The backend validates the payload, creates a unique record and stores the incident in MongoDB. The application publishes a real-time event so that connected clients can be informed. The incident can then be opened from the incident list or map to review its details and subsequent status updates.

### 5.4 Incident Lifecycle

| Status | Meaning |
|--------|---------|
| Reported | The incident has been submitted and recorded. |
| Verified | The incident has been reviewed or confirmed by an authorised person, where this workflow is enabled. |
| Responding | A response or assistance activity has been initiated. |
| Resolved | The incident has been marked as resolved. |

### 5.5 Real-Time Event Handling

Socket.IO maintains communication between the server and connected clients. The server can emit an incident alert after a new incident is accepted. The client-side alert component listens for the corresponding event and presents the notification. Event payloads should contain only the information required by the receiving interface; sensitive personal information should not be broadcast unnecessarily.

---

## CHAPTER 6: DATABASE DESIGN

### 6.1 Database Overview

SafeSphere uses MongoDB as its persistent database. MongoDB stores application data as BSON documents grouped into collections. This document-oriented structure is suitable for records that contain nested information, such as incident locations, response timelines and community post comments.

The core data model described in the project consists of five principal entities: User, Incident, EmergencyContact, CommunityPost and Alert. The logical relationships between these entities are maintained through identifiers such as reportedBy, authorId and incidentId.

### 6.2 Core Collections and Fields

| Collection / Entity | Representative fields | Purpose |
|--------------------|----------------------|---------|
| User | _id, name, email, phone, address, location, isVolunteer, skills, isAdmin, createdAt | Stores resident profile and role-related information. |
| Incident | _id, title, description, category, severity, status, location, reportedBy, timeline, respondingServices, alertedResidents, createdAt | Stores incident details, geographic information and response history. |
| EmergencyContact | _id, name, type, phone, address, is24x7, description | Stores emergency service directory entries. |
| CommunityPost | _id, authorId, body, incidentId, createdAt, likes, comments | Stores community updates and their interactions. |
| Alert | _id, incidentId, message, severity, coordinates, broadcastRadius, createdAt | Stores alert information associated with incident events. |

### 6.3 Entity Relationships

- One user may report multiple incidents. The relationship is represented through the reportedBy user identifier in incident records.
- One user may publish multiple community posts. The relationship is represented through authorId in community post records.
- One incident may be associated with one or more alert records. The relationship is represented through incidentId.
- A community post may optionally be linked to one incident through incidentId.
- Incident records may contain embedded timeline entries to preserve the chronological sequence of status changes and response updates.

---

## CHAPTER 7: IMPLEMENTATION AND TECHNOLOGY STACK

### 7.1 Technology Stack

| Technology | Role in SafeSphere |
|-----------|-------------------|
| React.js | Component-based frontend user interface. |
| Node.js | JavaScript runtime for backend execution. |
| Express.js | HTTP server and REST API routing. |
| MongoDB | Persistent document database. |
| Socket.IO | Real-time, event-based communication between server and connected clients. |
| Leaflet | Interactive map rendering and incident markers. |
| Tailwind CSS | Utility-first styling for responsive interface layouts. |

### 7.2 Frontend Implementation

The frontend is implemented using React through the Next.js App Router. The application is divided into route-level pages for the dashboard, incident views, map, emergency contacts, volunteers, community feed and administration. Shared components support consistent navigation and common behaviours. Tailwind CSS is used to style interface elements and support responsive layouts.

### 7.3 Backend Implementation

The backend uses Node.js and Express to expose REST endpoints grouped by application domain. The route layer receives requests, validates input and coordinates database operations. A shared Socket.IO service is attached to the HTTP server to manage client connections and distribute supported events.

### 7.4 Database Integration

MongoDB is used for persistent storage of the application's core records. The backend maps application entities to MongoDB documents and uses identifiers to associate users, incidents, alerts and community posts. Database connection settings should be provided through environment variables rather than hard-coded into source files.

### 7.5 Map Integration

Leaflet is used to render an interactive map. Incident coordinates are represented as map markers, and selecting a marker can display contextual information such as incident title, category and status. Map rendering depends on valid coordinate data and an available map tile service.

---

## CHAPTER 8: NETWORK DESIGN AND SECURITY

### 8.1 Client–Server Communication

The frontend communicates with the backend using HTTP-based REST APIs for operations such as creating incidents, retrieving lists and managing community content. Socket.IO provides a persistent event channel for real-time notifications. Both communication mechanisms are served by the backend application and use the configured server origin.

### 8.2 Network Flow

SafeSphere uses different communication mechanisms to transfer data between the frontend, backend, database and external map services.

**1. Browser to Backend API**
- Protocol: HTTPS / REST
- Purpose: Allows users to submit incident reports, retrieve application data, update records and perform other application operations through REST APIs.

**2. Browser to Real-Time Service**
- Protocol: Socket.IO over WebSocket.
- Purpose: Enables connected users to receive incident notifications and real-time application updates without repeatedly requesting data from the server.

**3. Backend to MongoDB**
- Protocol: MongoDB driver connection.
- Purpose: Allows the backend to read and write persistent application records, including user details, incidents, emergency contacts, community posts and alerts.

**4. Browser to Map Tile Provider**
- Protocol: HTTPS tile requests.
- Purpose: Retrieves map tiles from the external map provider to render the background layer of the interactive map.

### 8.3 Security Considerations

- Transport security: Use HTTPS and secure WebSocket connections in deployed environments.
- Origin control: Configure CORS to allow only trusted frontend origins.
- Credential management: Store database credentials and other secrets in environment variables or a secrets manager; do not commit them to source control.
- Authentication and authorisation: Require authenticated sessions for operations that modify records or expose privileged functions. Enforce role checks on the server rather than relying only on frontend visibility.
- Input validation: Validate all request fields, identifiers, enumerated values and text lengths before database operations.
- Data minimisation: Do not expose private phone numbers, addresses or precise coordinates beyond the access required for the feature.

---

## CHAPTER 9: CONCLUSION AND FUTURE SCOPE

### 9.1 Conclusion

SafeSphere presents a neighbourhood-focused platform for reporting emergencies and improving local situational awareness. It brings incident submission, real-time notifications, map-based visualisation, emergency contact access, volunteer discovery, community discussion and administrative monitoring into one web application.

The system combines a React and Next.js frontend with a Node.js and Express backend, MongoDB persistence, Socket.IO event communication and Leaflet map visualisation. Its modular organisation separates user-facing features from backend API and data responsibilities. The project demonstrates how web technologies can be used to support faster information sharing and more organised community-level coordination.

### 9.2 Current Project Capabilities

| Area | Capability described in the project |
|------|-------------------------------------|
| Incident management | Incident submission, listing, detail view and lifecycle information. |
| Real-time communication | Socket.IO event-based notifications for connected clients. |
| Map interface | Leaflet-based visualisation of incidents with location information. |
| Emergency directory | Categorised emergency service contacts and telephone links. |
| Volunteer registry | Resident volunteer profiles and skill information. |
| Community feed | Posts, likes, comments and optional incident association. |
| Administration | Management views and summary information. |

### 9.3 Future Enhancements

- Strengthen authentication and role-based access control, including secure password hashing where password-based login is used.
- Introduce web push notifications so users may receive alerts when the application is not open.
- Add incident verification and moderation workflows to reduce misinformation and duplicate reports.
- Improve accessibility, multilingual support and mobile usability.
- Add automated backups, monitoring, audit logs and operational dashboards for a production deployment.

---

## REFERENCES

1. React Team, "React Documentation," Meta. Available: https://react.dev/
2. Vercel, "Next.js 14 Documentation – App Router." Available: https://nextjs.org/docs/14
3. OpenJS Foundation, "Node.js Documentation." Available: https://nodejs.org/docs/latest/api/
4. OpenJS Foundation, "Express.js Documentation." Available: https://expressjs.com/
5. MongoDB, Inc., "MongoDB Manual." Available: https://www.mongodb.com/docs/
6. Socket.IO, "Socket.IO Documentation." Available: https://socket.io/docs/v4/
7. Vladimir Agafonkin, "Leaflet – JavaScript Library for Interactive Maps." Available: https://leafletjs.com/reference.html
8. OpenStreetMap Foundation, "OpenStreetMap – Copyright and License." Available: https://www.openstreetmap.org/copyright
9. Tailwind Labs, "Tailwind CSS Documentation." Available: https://tailwindcss.com/docs
10. Mozilla Developer Network (MDN), "Web APIs and HTTP Documentation." Available: https://developer.mozilla.org/

---

## APPENDIX A: API SUMMARY

| Module | Method and route | Purpose |
|--------|-----------------|---------|
| Incidents | POST /api/incidents | Create an incident report. |
| Incidents | GET /api/incidents | Retrieve and filter incidents. |
| Incidents | PATCH /api/incidents/:id/status | Update an incident's status. |
| Incidents | DELETE /api/incidents/:id | Delete an incident record. |
| Users | POST /api/users | Create a user profile. |
| Users | GET /api/users | Retrieve user or volunteer records. |
| Users | POST /api/users/:id/volunteer | Register a user as a volunteer. |
| Emergency | GET /api/emergency-contacts | Retrieve emergency contacts. |
| Emergency | POST /api/emergency-contacts | Create an emergency contact record. |
| Community | POST /api/community | Create a community post. |
| Admin | GET /api/admin/stats | Retrieve administrative summary statistics. |
| Admin | PATCH /api/admin/users/:id/admin | Update an administrative role flag. |
| Admin | GET /api/admin/export | Export administrative data, where enabled. |
| Health | GET /api/health | Return a basic backend health response. |
