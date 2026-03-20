import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/db';

class AppSetting extends Model {
  public id!: number;
  public key!: string;
  public value!: any;
}

AppSetting.init({
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  key: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  value: {
    type: DataTypes.JSON,
    allowNull: false,
  }
}, {
  sequelize,
  tableName: 'app_settings',
  timestamps: true,
  underscored: true,
});

export default AppSetting;
