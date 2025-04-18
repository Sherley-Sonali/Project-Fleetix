import express, { Request, Response } from 'express';
import { AppDataSource } from '../db/connection';
import { Employee } from '../entities/Employee';
import { User } from '../entities/User';

const router = express.Router();
const employeeRepo = AppDataSource.getRepository(Employee);
const userRepo = AppDataSource.getRepository(User);

// GET /employees - list all employees with user info
router.get('/', async (req, res) => {
  try {
    const employees = await employeeRepo.find({ relations: ['user'] });
    res.json(employees);
  } catch (err) {
    console.error('Error fetching employees:', err);
    res.status(500).json({ message: 'Failed to fetch employees', error: (err as any).message });
  }
});

// POST /employees - create new employee
router.post('/', async (req, res) => {
  try {
    const { userId, pickupLocation, dropLocation, shiftStartTime, shiftEndTime } = req.body;
    const user = await userRepo.findOneBy({ id: userId });
    if (!user) return res.status(400).json({ message: 'User not found' });
    const employee = employeeRepo.create({ userId, pickupLocation, dropLocation, shiftStartTime, shiftEndTime });
    await employeeRepo.save(employee);
    res.status(201).json(employee);
  } catch (err) {
    console.error('Error creating employee:', err);
    res.status(500).json({ message: 'Failed to create employee', error: (err as any).message });
  }
});

// PUT /employees/:id - update employee
router.put('/:id', async (req, res) => {
  try {
    const { pickupLocation, dropLocation, shiftStartTime, shiftEndTime } = req.body;
    const employee = await employeeRepo.findOneBy({ userId: req.params.id });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    
    // Update basic fields
    employee.pickupLocation = pickupLocation;
    employee.dropLocation = dropLocation;
    
    // Handle time fields with proper validation
    if (shiftStartTime) {
      // Check if the time is in a valid format
      const parsedStartTime = new Date(shiftStartTime);
      if (!isNaN(parsedStartTime.getTime())) {
        employee.shiftStartTime = parsedStartTime;
      } else {
        // If invalid time format, keep the existing value
        console.warn('Invalid shiftStartTime format received:', shiftStartTime);
      }
    }
    
    if (shiftEndTime) {
      // Check if the time is in a valid format
      const parsedEndTime = new Date(shiftEndTime);
      if (!isNaN(parsedEndTime.getTime())) {
        employee.shiftEndTime = parsedEndTime;
      } else {
        // If invalid time format, keep the existing value
        console.warn('Invalid shiftEndTime format received:', shiftEndTime);
      }
    }
    
    await employeeRepo.save(employee);
    res.json(employee);
  } catch (err) {
    console.error('Error updating employee:', err as any);
    res.status(500).json({ message: 'Failed to update employee', error: (err as any).message });
  }
});

// DELETE /employees/:id - delete employee
router.delete('/:id', async (req, res) => {
  try {
    const employee = await employeeRepo.findOneBy({ userId: req.params.id });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    
    await employeeRepo.remove(employee);
    res.json({ message: 'Employee deleted successfully' });
  } catch (err) {
    console.error('Error deleting employee:', err);
    res.status(500).json({ message: 'Failed to delete employee', error: (err as any).message });
  }
});

// DELETE /employees/:id - delete employee
router.delete('/:id', async (req, res) => {
  try {
    const employee = await employeeRepo.findOneBy({ userId: req.params.id });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    await employeeRepo.remove(employee);
    res.json({ message: 'Employee deleted' });
  } catch (err) {
    console.error('Error deleting employee:', err as any);
    res.status(500).json({ message: 'Failed to delete employee', error: (err as any).message });
  }
});

export default router;
