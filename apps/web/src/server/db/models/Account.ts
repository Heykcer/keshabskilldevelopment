import crypto from "node:crypto";
import { DataTypes, Model, type Optional } from "sequelize";
import { getSequelize } from "@/server/db/sequelize";

export interface AccountAttributes {
  id: string;
  email: string;
  password_hash: string;
  status: string;
  created_at: Date;
}

type AccountCreationAttributes = Optional<AccountAttributes, "id" | "status" | "created_at">;

export class Account
  extends Model<AccountAttributes, AccountCreationAttributes>
  implements AccountAttributes
{
  declare id: string;
  declare email: string;
  declare password_hash: string;
  declare status: string;
  declare created_at: Date;
}

export function initAccountModel() {
  const sequelize = getSequelize();
  Account.init(
    {
      id: { type: DataTypes.UUID, defaultValue: () => crypto.randomUUID(), primaryKey: true },
      email: { type: DataTypes.TEXT, allowNull: false, unique: true },
      password_hash: { type: DataTypes.TEXT, allowNull: false },
      status: { type: DataTypes.TEXT, allowNull: false, defaultValue: "active" },
      created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: () => new Date() },
    },
    {
      sequelize,
      tableName: "accounts",
      timestamps: false,
    }
  );
  return Account;
}
