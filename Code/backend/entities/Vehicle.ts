import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { Driver } from "./Driver";

@Entity("vehicles")
export class Vehicle {
  @PrimaryGeneratedColumn("uuid")
  vehicleId!: string;

  @Column()
  vehicleType!: string;

  @Column({ type: "int" })
  seatingCapacity!: number;

  @Column()
  licensePlate!: string;

  @Column({ type: "uuid", nullable: true })
  assignedDriverId!: string;

  @ManyToOne(() => Driver)
  @JoinColumn({ name: "assignedDriverId" })
  assignedDriver!: Driver;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
