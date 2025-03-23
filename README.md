# Fleetix: Project Overview

This project was an undertaking of the team "Team 28" for the course "Design and Analysis of Software Systems" (DASS) in Spring 2025.

## Problem Statement
Fleetix addresses open source route optimization B2B services for employee transportation, specifically tackling scenarios involving multiple pickups and drop-offs.

## System Overview
This comprehensive solution optimizes employee transportation management with features including:
- Route optimization for one-to-one, many-to-one and many-to-many scenarios
- Geocoding of employee locations
- Road network graph representation
- Constraint handling (vehicle capacity, time windows, route duration)
- Visualization of optimized routes on a map

## Technology Stack
- **Frontend**: Next.js with TypeScript
- **Backend**: Next.js
- **Database**: PostgreSQL
- **Mapping**: OpenStreetMap (OSM)
- **Route Optimization**: Open Source Routing Machine (OSRM)

# How to Run

Follow these steps to set up and run the project:

```bash
# Clone the repository
git clone https://github.com/DASS-Spring-2025/dass-spring-2025-project-team-28.git

# Navigate to the project directory
cd dass-spring-2025-project-team-28

# Navigate to the frontend code directory
cd Code/frontend

# Install dependencies
npm i

# Start the development server (should start on http://localhost:3000)
npm run dev

# Open the website in your browser
# The application will be available at http://localhost:3000

# Navigate to the backend code directory (in a new terminal, preferrably)
cd Code/backend

# Install dependencies
npm i

# Start the development server (should start on http://localhost:3001)
npm run dev

# Note that PostgreSQL server don't seem to work on IIIT college network
# So, ensure you are connected to a different network
```

# Documentation and Resources

All necessary documentation and resources for the project can be found in the following directories:

- **[`Important Documents`](./Docs/)**: Contains design documents, project plans, and presentations.
  - [SRS Document](./Docs/SRS_Document.pdf): System Requirements Specification.
  - [Project Plan](./Docs/Project_Plan.pdf): Project planning and timeline.
  - [Design Document](./Docs/Design_Document.pdf): Detailed design specifications.
  - [R1 Presentation](./Docs/R1_Presentation.pdf): Presentation for the first release.

- **[`Market Research`](./Market%20Research/)**: Includes research on tools and technologies used in the project.
  - [Cost Analysis](./Market%20Research/CostAnalysis.md): Detailed pricing overview of Google Maps Platform services.
  - [Data Acquisition](./Market%20Research/DataAcquisition.md): Documentation on acquiring and working with OSM data.
  - [Geocode](./Market%20Research/Geocode.md): Information about geocoding employee addresses with code examples.
  - [Google API](./Market%20Research/GoogleAPI.md): Analysis of Google Maps Platform costs and features.
  - [Grasshopper](./Market%20Research/Grasshopper.md): Details about the Grasshopper Optimization Algorithm.
  - [Heuristics](./Market%20Research/Heuristics.md): Documentation on heuristic algorithms for route optimization.
  - [VROOM](./Market%20Research/vroom.md): Overview of VROOM for vehicle route optimization.

- **[`Minutes of Meetings`](./MoM/)**: Minutes of Meetings with the client and team.
  - [Client/](./MoM/Client/): Contains MoMs for all client meetings.
  - [Team/](./MoM/Team/): Contains MoMs for all internal team meetings.

- **[`Code`](./Code/)**: Source code for the project.
  - [frontend/](./Code/frontend/): Frontend application built with Next.js.
  - [backend/](./Code/backend/): Backend services and APIs.
  - [google_maps/](./Code/google_maps/): Template code for testing Google APIs once we receive access.

- **[`Archive`](./Archive/)**: Contains all previous versions of live documents present in the `Docs/` directory.

For any additional information or queries, refer to the `README.md` files in respective directories.
