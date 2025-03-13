Below is the updated table reflecting the revised design. In this version, individual constraints (such as vehicle capacity) have been moved to their natural classes (e.g., Vehicle), and the relationships have been adjusted so that an Employee now directly references its assigned Route and the RoutingEngine directly computes Route instances.

---

| **Class**         | **Public Attributes**                                                                                                                                  | **Public Methods**                                                                                                                                                                         | **Description**                                                                                                                                                                                                                                                                                                   |
|-------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Geocoder**      | *(None)*                                                                                                                                               | + **geocode(address: String): Coordinates**<br>+ **validateAddress(address: String): Boolean**                                                                                            | Converts address strings into geographic coordinates using an OSM library and validates the addresses before processing.                                                                                                                                                                                           |
| **Employee**      | + **employeeId: String**<br>+ **name: String**<br>+ **address: String**<br>+ **coordinates: Coordinates**<br>+ **assignedRoute: Route**             | + **updatePreferences(preferences: Preferences): void**                                                                                                                                    | Represents an employee with essential personal and location details. The assignedRoute attribute directly links the employee to the Route computed by the RoutingEngine, emphasizing that each employee may be associated with a specific route.                                                         |
| **RoadNetwork**   | + **networkGraph: Graph**                                                                                                                                | + **loadNetwork(): Graph**<br>+ **getPath(src: Coordinates, dest: Coordinates): Route**                                                                                                     | Encapsulates the city/town’s road network as a graph and offers methods to load network data and compute paths between coordinates for routing purposes.                                                                                                                                                         |
| **RoutingEngine** | *(None)*                                                                                                                                               | + **calculateRoute(employees: List<Employee>, maxDelay: int, waitTime: int): Route**<br>+ **calculateManyToManyRoute(vehicles: List<Vehicle>, employees: List<Employee>, maxDelay: int, waitTime: int): List<Route>** | Serves as the core algorithm that computes optimal routes. Instead of a separate Constraints class, it directly accepts parameters (maxDelay, waitTime) that influence the routing. It also “computes” Route instances which can be linked to employees and vehicles.                                  |
| **VroomClient**   | *(None)*                                                                                                                                               | + **sendRoutingRequest(req: RoutingRequest): Route**                                                                                                                                       | Acts as a wrapper for the VROOM API. It handles routing requests based on input parameters (such as employee locations and routing parameters) and returns computed routes.                                                                                                                                    |
| **GoogleMapsClient** | *(None)*                                                                                                                                            | + **getDirections(src: Coordinates, dest: Coordinates): Route**<br>+ **getTrafficData(): TrafficData**                                                                                    | Provides supplementary routing information, such as alternative directions and real-time traffic data, via integration with the Google Maps API.                                                                                                                                                                |
| **Route**         | + **routeId: String**<br>+ **stops: List<Stop>**<br>+ **distance: double**<br>+ **duration: double**                                                   | + **display(): void**                                                                                                                                                                      | Represents a computed route that includes details like the route ID, list of stops (pickup and drop-off points), total distance, and duration. The display method can be used to render the route details visually.                                                                                          |
| **Vehicle**       | + **vehicleId: String**<br>+ **capacity: int**<br>+ **currentLocation: Coordinates**                                                                 | + **updateLocation(loc: Coordinates): void**<br>+ **assignRoute(route: Route): void**                                                                                                      | Models the transport vehicle. It now directly maintains its capacity (instead of a separate Constraints class) along with the current location. Vehicles can have routes assigned to them as computed by the RoutingEngine.                                                                                     |
| **RealTimeTracker** | *(None)*                                                                                                                                             | + **updateVehicleLocation(vehicleId: String, loc: Coordinates): void**<br>+ **getVehicleLocation(vehicleId: String): Coordinates**                                                            | Facilitates real-time tracking of vehicles by updating and retrieving their locations. This is essential for dynamic rerouting and for informing both drivers and administrators of the vehicles’ positions.                                                                                               |
| **MapVisualizer** | *(None)*                                                                                                                                               | + **renderRoute(route: Route): void**<br>+ **updateMap(route: Route): void**                                                                                                                | Manages the visual representation of routes on a map. It integrates with mapping services to render routes and update them dynamically as routing information changes (e.g., due to traffic updates).                                                                                                        |

---

### Summary

- **Distributed Constraints:**  
  - **Vehicle:** Now directly includes its capacity, reflecting that this property is intrinsic to a vehicle.  
  - **RoutingEngine:** Accepts routing parameters (maxDelay and waitTime) directly as method parameters instead of relying on a separate Constraints class.  

- **Relationship Adjustments:**  
  - **Employee to Route:** Employees now have an **assignedRoute** attribute, making it clear which route they are associated with.  
  - **RoutingEngine to Route:** The RoutingEngine now directly “computes” Route instances, tightening the connection between the routing algorithm and the results it produces.

These updates result in a more natural and cohesive design where each class is responsible for its own intrinsic data, leading to clearer relationships and a design that closely mirrors the domain.






---
class RealTimeTracker {
        +updateVehicleLocation(vehicleId: String, loc: Coordinates): void
        +getVehicleLocation(vehicleId: String): Coordinates
    }
    
    class MapVisualizer {
        +renderRoute(route: Route): void
        +updateMap(route: Route): void
    }
    
    class UserInterface {
        +showEmployeeDashboard(emp: Employee): void
        +showDriverDashboard(driver: Driver): void
        +showAdminDashboard(admin: Admin): void
    }
    


        RealTimeTracker ..> Vehicle : tracks
    UserInterface ..> MapVisualizer : uses