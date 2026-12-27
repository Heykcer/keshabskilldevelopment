import { DataTypes, Model, type Optional } from "sequelize";
import { getSequelize } from "@/lib/sequelize";

export interface CourseAttributes {
  id: string;
  slug: string;
  title: string;
  published: boolean;
  created_at: Date;
}

type CourseCreationAttributes = Optional<CourseAttributes, "id" | "published" | "created_at">;

export class Course
  extends Model<CourseAttributes, CourseCreationAttributes>
  implements CourseAttributes
{
  declare id: string;
  declare slug: string;
  declare title: string;
  declare published: boolean;
  declare created_at: Date;
}

export function initCourseModel() {
  const sequelize = getSequelize();
  Course.init(
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      slug: { type: DataTypes.TEXT, allowNull: false, unique: true },
      title: { type: DataTypes.TEXT, allowNull: false },
      published: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    {
      sequelize,
      tableName: "courses",
      timestamps: false,
    }
  );
  return Course;
}
