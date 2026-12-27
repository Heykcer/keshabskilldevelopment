import { DataTypes, Model, type Optional } from "sequelize";
import { getSequelize } from "@/lib/sequelize";

export interface MembershipAttributes {
  id: string;
  account_id: string;
  branch_id: string | null;
  role: string;
  active: boolean;
  status: string;
  valid_from: Date;
  valid_until: Date | null;
}

type MembershipCreationAttributes = Optional<
  MembershipAttributes,
  "id" | "branch_id" | "active" | "status" | "valid_from" | "valid_until"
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
  declare status: string;
  declare valid_from: Date;
  declare valid_until: Date | null;
}

export function initMembershipModel() {
  const sequelize = getSequelize();
  Membership.init(
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      account_id: { type: DataTypes.UUID, allowNull: false },
      branch_id: { type: DataTypes.UUID, allowNull: true },
      role: { type: DataTypes.TEXT, allowNull: false },
      active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      status: { type: DataTypes.TEXT, allowNull: false, defaultValue: "active" },
      valid_from: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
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
