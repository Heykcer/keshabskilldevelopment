import crypto from "node:crypto";
import { DataTypes, Model, type Optional } from "sequelize";
import { getSequelize } from "@/server/db/sequelize";

export interface MembershipAttributes {
  id: string;
  account_id: string;
  branch_id: string | null;
  role: string;
  active: boolean;
  valid_from: Date;
  valid_until: Date | null;
}

type MembershipCreationAttributes = Optional<
  MembershipAttributes,
  "id" | "branch_id" | "active" | "valid_from" | "valid_until"
>;

export class Membership
  extends Model<MembershipAttributes, MembershipCreationAttributes>
  implements MembershipAttributes
{
  declare id: string;
  declare account_id: string;
  declare branch_id: string | null;
  declare role: string;
  declare active: boolean;
  declare valid_from: Date;
  declare valid_until: Date | null;
}

export function initMembershipModel() {
  const sequelize = getSequelize();
  Membership.init(
    {
      id: { type: DataTypes.UUID, defaultValue: () => crypto.randomUUID(), primaryKey: true },
      account_id: { type: DataTypes.UUID, allowNull: false },
      branch_id: { type: DataTypes.UUID, allowNull: true },
      role: { type: DataTypes.TEXT, allowNull: false },
      active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      valid_from: { type: DataTypes.DATE, allowNull: false, defaultValue: () => new Date() },
      valid_until: { type: DataTypes.DATE, allowNull: true },
    },
    {
      sequelize,
      tableName: "memberships",
      timestamps: false,
    }
  );
  return Membership;
}
