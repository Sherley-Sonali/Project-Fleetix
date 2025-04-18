import { Router, Request, Response, NextFunction, RequestHandler } from 'express';
import { AppDataSource } from '../db/connection';
import { Employee } from '../entities/Employee';
import { User } from '../entities/User';
import { Equal } from 'typeorm';

const router = Router();
const employeeRepository = AppDataSource.getRepository(Employee);
const userRepository = AppDataSource.getRepository(User);

// Get all employees
router.get('/', (async (req, res) => {
  try {
    const employees = await employeeRepository.find({
      relations: ['user']
    });
    res.json(employees);
  } catch (error) {
    console.error('Error fetching employees:', error);
    res.status(500).json({ message: 'Server error fetching employees' });
  }
}) as RequestHandler);

// Create a new employee
router.post('/', (async (req, res) => {
  try {
    const { userId, pickupLocation, dropLocation, shiftStartTime, shiftEndTime } = req.body;

    // Validate required fields
    if (!userId) {
      res.status(400).json({ message: 'User ID is required' });
      return;
    }

    // Check if user exists
    const user = await userRepository.findOneBy({ id: userId });
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    const employee = new Employee();
    employee.userId = userId;
    if (pickupLocation) employee.pickupLocation = pickupLocation;
    if (dropLocation) employee.dropLocation = dropLocation;
    if (shiftStartTime) employee.shiftStartTime = new Date(shiftStartTime);
    if (shiftEndTime) employee.shiftEndTime = new Date(shiftEndTime);

    await employeeRepository.save(employee);
    res.status(201).json(employee);

  } catch (error) {
    console.error('Error creating employee:', error);
    res.status(500).json({ message: 'Server error creating employee' });
  }
}) as RequestHandler);

// Update an employee
router.put('/:userId', (async (req, res) => {
  try {
    const userId = req.params.userId;
    const { pickupLocation, dropLocation, shiftStartTime, shiftEndTime } = req.body;

    // Find the employee
    const employee = await employeeRepository.findOne({
      where: { userId: Equal(userId) },
      relations: ['user']
    });

    if (!employee) {
      res.status(404).json({ message: 'Employee not found' });
      return;
    }

    // Update employee fields
    if (pickupLocation !== undefined) employee.pickupLocation = pickupLocation;
    if (dropLocation !== undefined) employee.dropLocation = dropLocation;
    if (shiftStartTime !== undefined) employee.shiftStartTime = new Date(shiftStartTime);
    if (shiftEndTime !== undefined) employee.shiftEndTime = new Date(shiftEndTime);

    // Save the updated employee
    await employeeRepository.save(employee);
    res.json(employee);
  } catch (error) {
    console.error('Error updating employee:', error);
    res.status(500).json({ message: 'Server error updating employee' });
  }
}) as RequestHandler);

// Get employee by userId
router.get('/:userId', (async (req, res) => {
  try {
    const userId = req.params.userId;
    const employee = await employeeRepository.findOne({ 
      where: { userId: Equal(userId) },
      relations: ['user']
    });

    if (!employee) {
      res.status(404).json({ message: 'Employee not found' });
      return;
    }

    res.json(employee);
  } catch (error) {
    console.error('Error fetching employee:', error);
    res.status(500).json({ message: 'Server error fetching employee' });
  }
}) as RequestHandler);

// Delete an employee
router.delete('/:userId', (async (req, res) => {
  try {
    const userId = req.params.userId;
    const employee = await employeeRepository.findOneBy({ userId: Equal(userId) });

    if (!employee) {
      res.status(404).json({ message: 'Employee not found' });
      return;
    }

    await employeeRepository.remove(employee);
    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    console.error('Error deleting employee:', error);
    res.status(500).json({ message: 'Server error deleting employee' });
  }
}) as RequestHandler);

export default router;
