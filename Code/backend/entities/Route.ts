import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { Driver } from "./Driver";

@Entity("routes")
export class Route {
  @PrimaryGeneratedColumn("uuid")
  routeId!: string;

  @Column({ type: "timestamp" })
  startTime!: Date;

  @Column({ type: "timestamp" })
  endTime!: Date;

  @Column()
  date!: Date;

  @Column("text")
  source!: string;

  @Column("text")
  destination!: string;

  @Column("float")
  totalDistance!: number;

  @Column("float")
  estimatedTime!: number;

  // Add column for employees - storing as a JSON array of employee IDs
  @Column("simple-array", { nullable: true })
  employeeIds!: string[];

  @Column({ type: "uuid", nullable: true })
  assignedDriverId!: string;

  @ManyToOne(() => Driver)
  @JoinColumn({ name: "assignedDriverId" })
  assignedDriver!: Driver;

  @Column("float")
  restTime!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

