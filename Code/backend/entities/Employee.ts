import { Entity, Column, CreateDateColumn, UpdateDateColumn, OneToOne, JoinColumn, PrimaryColumn } from "typeorm";
import { User } from "./User";

@Entity("employees")
export class Employee {
  // Use userId as the primary key instead of generating a new ID
  @PrimaryColumn("uuid")
  userId!: string;

  // Create the one-to-one relationship with User entity
  @OneToOne(() => User)
  @JoinColumn({ name: "userId" })
  user!: User;

  @Column()
  pickupLocation!: string;

  @Column()
  dropLocation!: string;

  @Column({ type: "timestamp" })
  shiftStartTime!: Date;

  @Column({ type: "timestamp" })
  shiftEndTime!: Date;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
