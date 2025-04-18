import { AppDataSource } from "../db/connection";
import { Driver } from "../entities/Driver";
import { Route } from "../entities/Route";

export class DriverAssignmentService {
  private driverRepository = AppDataSource.getRepository(Driver);
  private routeRepository = AppDataSource.getRepository(Route);

  async assignDriverToRoute(routeId: string): Promise<{ success: boolean; message: string; driverId?: string }> {
    const route = await this.routeRepository.findOne({ where: { routeId } });
    if (!route) {
      return { success: false, message: "Route not found" };
    }

    if (route.assignedDriverId) {
      return { success: false, message: "Route already has an assigned driver" };
    }

    // Find available drivers (not assigned to any overlapping routes)
    const availableDrivers = await this.findAvailableDrivers(route.startTime, route.endTime, route.restTime);

    if (availableDrivers.length === 0) {
      return { success: false, message: "No available drivers for this time slot" };
    }

    // Select the driver with the least assignments (simple load balancing)
    const selectedDriver = availableDrivers.reduce((prev, current) => 
      (prev.drivesCount || 0) < (current.drivesCount || 0) ? prev : current
    );

    // Update the route with the assigned driver
    route.assignedDriverId = selectedDriver.userId;
    await this.routeRepository.save(route);

    // Update driver's availability
    const endTimeWithRest = new Date(route.endTime);
    endTimeWithRest.setMinutes(endTimeWithRest.getMinutes() + (route.restTime || 15));

    selectedDriver.isAvailable = false;
    selectedDriver.availableFrom = endTimeWithRest;
    selectedDriver.drivesCount = (selectedDriver.drivesCount || 0) + 1;
    await this.driverRepository.save(selectedDriver);

    return { 
      success: true, 
      message: `Driver ${selectedDriver.userId} assigned successfully`,
      driverId: selectedDriver.userId
    };
  }

  private async findAvailableDrivers(startTime: Date, endTime: Date, restTime: number = 15): Promise<Driver[]> {
    const endTimeWithRest = new Date(endTime);
    endTimeWithRest.setMinutes(endTimeWithRest.getMinutes() + restTime);

    // Find drivers who:
    // 1. Are marked as available OR
    // 2. Will become available before this route starts
    return await this.driverRepository
      .createQueryBuilder("driver")
      .where("driver.isAvailable = :isAvailable", { isAvailable: true })
      .orWhere("driver.availableFrom <= :startTime", { startTime })
      .getMany();
  }

  async checkDriverAvailability(driverId: string, startTime: Date, endTime: Date): Promise<boolean> {
    const driver = await this.driverRepository.findOne({ where: { userId: driverId } });
    if (!driver) return false;

    if (driver.isAvailable) return true;

    // If driver is marked as unavailable but their availability starts before this route
    return driver.availableFrom ? driver.availableFrom <= startTime : false;
  }
}