import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface PipelineMetricAttributes {
    id: number;
    date: Date;
    workspace: string;
    repoSlug: string;
    totalRuns: number;
    successfulRuns: number;
    failedRuns: number;
    avgDurationSeconds: number | null;
    healthScore: number | null;
}

interface PipelineMetricCreationAttributes
    extends Optional<PipelineMetricAttributes, 'id' | 'avgDurationSeconds' | 'healthScore'> { }

class PipelineMetric
    extends Model<PipelineMetricAttributes, PipelineMetricCreationAttributes>
    implements PipelineMetricAttributes {
    public id!: number;
    public date!: Date;
    public workspace!: string;
    public repoSlug!: string;
    public totalRuns!: number;
    public successfulRuns!: number;
    public failedRuns!: number;
    public avgDurationSeconds!: number | null;
    public healthScore!: number | null;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

PipelineMetric.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        date: {
            type: DataTypes.DATEONLY,
            allowNull: false,
        },
        workspace: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        repoSlug: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'repo_slug',
        },
        totalRuns: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
            field: 'total_runs',
        },
        successfulRuns: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
            field: 'successful_runs',
        },
        failedRuns: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
            field: 'failed_runs',
        },
        avgDurationSeconds: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
            field: 'avg_duration_seconds',
        },
        healthScore: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'health_score',
        },
    },
    {
        sequelize,
        tableName: 'pipeline_metrics',
        timestamps: true,
        underscored: true,
        indexes: [
            {
                fields: ['date'],
            },
            {
                fields: ['workspace', 'repo_slug', 'date'],
                unique: true,
            },
        ],
    }
);

export default PipelineMetric;
