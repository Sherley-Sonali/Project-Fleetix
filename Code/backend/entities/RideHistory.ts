import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { Route } from "./Route";
import { Vehicle } from "./Vehicle";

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
  vehicleId!: string;

  @ManyToOne(() => Vehicle)
  @JoinColumn({ name: "vehicleId" })
  vehicle!: Vehicle;

  @Column({ type: "timestamp" })
  startTime!: Date;

  @Column({ type: "timestamp", nullable: true })
  endTime!: Date;

  @Column()
  status!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
