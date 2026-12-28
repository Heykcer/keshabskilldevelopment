import crypto from "node:crypto";
import { DataTypes, Model, type Optional } from "sequelize";
import { getSequelize } from "@/server/db/sequelize";

export interface BranchAttributes {
  id: string;
  code: string;
  name: string;
  active: boolean;
  admission_enabled: boolean;
  timezone: string;
}

type BranchCreationAttributes = Optional<
  BranchAttributes,
  "id" | "active" | "admission_enabled" | "timezone"
>;

export class Branch
  extends Model<BranchAttributes, BranchCreationAttributes>
  implements BranchAttributes
{
  declare id: string;
  declare code: string;
  declare name: string;
  declare active: boolean;
  declare admission_enabled: boolean;
  declare timezone: string;
}

export function initBranchModel() {
  const sequelize = getSequelize();
  Branch.init(
    {
      id: { type: DataTypes.UUID, defaultValue: () => crypto.randomUUID(), primaryKey: true },
      code: { type: DataTypes.TEXT, allowNull: false, unique: true },
      name: { type: DataTypes.TEXT, allowNull: false },
      active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      admission_enabled: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      timezone: { type: DataTypes.TEXT, allowNull: false, defaultValue: "Asia/Kolkata" },
    },
    {
      sequelize,
      tableName: "branches",
      timestamps: false,
    }
  );
  return Branch;
}
