import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import Pipeline from './Pipeline.model';

interface TestFailureAttributes {
    id: number;
    pipelineId: number;
    testName: string;
    errorMessage: string | null;
    stackTrace: string | null;
    durationMs: number | null;
    severity: string;
    createdAt: Date;
}

interface TestFailureCreationAttributes
    extends Optional<TestFailureAttributes, 'id' | 'errorMessage' | 'stackTrace' | 'durationMs'> { }

class TestFailure
    extends Model<TestFailureAttributes, TestFailureCreationAttributes>
    implements TestFailureAttributes {
    public id!: number;
    public pipelineId!: number;
    public testName!: string;
    public errorMessage!: string | null;
    public stackTrace!: string | null;
    public durationMs!: number | null;
    public severity!: string;
    public createdAt!: Date;

    public readonly updatedAt!: Date;
}

TestFailure.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        pipelineId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'pipeline_id',
            references: {
                model: Pipeline,
                key: 'id',
            },
            onDelete: 'CASCADE',
        },
        testName: {
            type: DataTypes.STRING(500),
            allowNull: false,
            field: 'test_name',
        },
        errorMessage: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'error_message',
        },
        stackTrace: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'stack_trace',
        },
        durationMs: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'duration_ms',
        },
        severity: {
            type: DataTypes.STRING(20),
            allowNull: false,
            defaultValue: 'medium',
        },
        createdAt: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
            field: 'created_at',
        },
    },
    {
        sequelize,
        tableName: 'test_failures',
        timestamps: true,
        underscored: true,
        indexes: [
            {
                fields: ['test_name'],
            },
            {
                fields: ['pipeline_id'],
            },
            {
                fields: ['created_at'],
            },
        ],
    }
);

// Define associations
Pipeline.hasMany(TestFailure, {
    foreignKey: 'pipelineId',
    as: 'testFailures',
});

TestFailure.belongsTo(Pipeline, {
    foreignKey: 'pipelineId',
    as: 'pipeline',
});

export default TestFailure;
