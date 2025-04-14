import { Entity, Column, CreateDateColumn, UpdateDateColumn, OneToOne, JoinColumn, PrimaryColumn } from "typeorm";
import { User } from "./User";

@Entity("drivers")
export class Driver {
  @PrimaryColumn("uuid")
  userId!: string;

  @OneToOne(() => User)
  @JoinColumn({ name: "userId" })
  user!: User;

  @Column()
  vehicleLicensePlate!: string;

  @Column({ type: "int" })
  drivesCount!: number;

  @Column({ type: "int" })
  capacity!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
