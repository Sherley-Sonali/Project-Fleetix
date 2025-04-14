import { Entity, Column, CreateDateColumn, UpdateDateColumn, OneToOne, JoinColumn, PrimaryColumn } from "typeorm";
import { User } from "./User";

@Entity("drivers")
export class Driver {
  // Use userId as the primary key instead of generating a new ID
  @PrimaryColumn("uuid")
  userId!: string;

  // Create the one-to-one relationship with User entity
  @OneToOne(() => User)
  @JoinColumn({ name: "userId" })
  user!: User;

  @Column()
  licenseNumber!: string;

  @Column()
  experienceYears!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
