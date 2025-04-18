import { Router } from 'express';
import { AppDataSource } from '../db/connection';
import { Driver } from '../entities/Driver';
import { User } from '../entities/User';

const router = Router();
const driverRepo = AppDataSource.getRepository(Driver);
const userRepo = AppDataSource.getRepository(User);

// GET /drivers - list all drivers with user info
router.get('/', async (req, res) => {
  try {
    const drivers = await driverRepo.find({ relations: ['user'] });
    res.json(drivers);
  } catch (err) {
    console.error('Error fetching drivers:', err);
    res.status(500).json({ message: 'Failed to fetch drivers', error: (err as any).message });
  }
});

// POST /drivers - create new driver
router.post('/', async (req, res) => {
  try {
    const { userId, vehicleLicensePlate, drivesCount, capacity } = req.body;
    const user = await userRepo.findOneBy({ id: userId });
    
    if (!user) return res.status(400).json({ message: 'User not found' });
    
    const driver = driverRepo.create({ 
      userId, 
      vehicleLicensePlate, 
      drivesCount: drivesCount || 0,
      capacity: capacity || 4
    });
    
    await driverRepo.save(driver);
    res.status(201).json(driver);
  } catch (err) {
    console.error('Error creating driver:', err);
    res.status(500).json({ message: 'Failed to create driver', error: (err as any).message });
  }
});

// PUT /drivers/:id - update driver
router.put('/:id', async (req, res) => {
  try {
    const { vehicleLicensePlate, drivesCount, capacity } = req.body;
    const driver = await driverRepo.findOneBy({ userId: req.params.id });
    
    if (!driver) return res.status(404).json({ message: 'Driver not found' });
    
    driver.vehicleLicensePlate = vehicleLicensePlate;
    driver.drivesCount = drivesCount;
    driver.capacity = capacity;
    
    await driverRepo.save(driver);
    res.json(driver);
  } catch (err) {
    console.error('Error updating driver:', err);
    res.status(500).json({ message: 'Failed to update driver', error: (err as any).message });
  }
});

// DELETE /drivers/:id - delete driver
router.delete('/:id', async (req, res) => {
  try {
    const driver = await driverRepo.findOneBy({ userId: req.params.id });
    if (!driver) return res.status(404).json({ message: 'Driver not found' });
    
    await driverRepo.remove(driver);
    res.json({ message: 'Driver deleted' });
  } catch (err) {
    console.error('Error deleting driver:', err);
    res.status(500).json({ message: 'Failed to delete driver', error: (err as any).message });
  }
});

export default router;