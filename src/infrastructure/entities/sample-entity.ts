import { Entity, Column, PrimaryGeneratedColumn } from "typeorm";

@Entity("sampleEntity") // Correct usage: No arguments are passed here
export class SampleEntity {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "text", nullable: true }) // Correct usage: No arguments are passed here if default options are used
    title?: string;

    @Column({ type: "enum", enum: ["active", "inactive"], default: "active" })
    status: string = "active";
}
