import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { Route } from "./Route";
import { Driver } from "./Driver";

@Entity("ride_history")
export class RideHistory {
  @PrimaryGeneratedColumn("uuid")
  rideId!: string;

  @Column("uuid")
  routeId!: string;

  @ManyToOne(() => Route)
  @JoinColumn({ name: "routeId" })
  route!: Route;

  @Column("uuid")
  driverId!: string;

  @ManyToOne(() => Driver)
  @JoinColumn({ name: "vehicleId" })
  driver!: Driver;

  @Column({ type: "timestamp" })
  startTime!: Date;

  @Column({ type: "timestamp", nullable: true })
  endTime?: Date;  

  @Column()
  status!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
