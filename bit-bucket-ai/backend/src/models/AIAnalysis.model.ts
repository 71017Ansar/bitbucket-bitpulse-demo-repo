import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import TestFailure from './TestFailure.model';

interface AIAnalysisAttributes {
    id: number;
    testFailureId: number;
    suggestion: string;
    rootCauseCategory: string;
    isFlaky: boolean;
    failureProbability: number;
    confidenceScore: number;
    modelVersion: string;
    createdAt: Date;
}

interface AIAnalysisCreationAttributes extends Optional<AIAnalysisAttributes, 'id'> { }

class AIAnalysis
    extends Model<AIAnalysisAttributes, AIAnalysisCreationAttributes>
    implements AIAnalysisAttributes {
    public id!: number;
    public testFailureId!: number;
    public suggestion!: string;
    public rootCauseCategory!: string;
    public isFlaky!: boolean;
    public failureProbability!: number;
    public confidenceScore!: number;
    public modelVersion!: string;
    public createdAt!: Date;

    public readonly updatedAt!: Date;
}

AIAnalysis.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        testFailureId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'test_failure_id',
            references: {
                model: TestFailure,
                key: 'id',
            },
            onDelete: 'CASCADE',
        },
        suggestion: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        rootCauseCategory: {
            type: DataTypes.STRING(50),
            allowNull: false,
            field: 'root_cause_category',
        },
        isFlaky: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            field: 'is_flaky',
        },
        failureProbability: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'failure_probability',
        },
        confidenceScore: {
            type: DataTypes.DECIMAL(3, 2),
            allowNull: false,
            field: 'confidence_score',
        },
        modelVersion: {
            type: DataTypes.STRING(50),
            allowNull: false,
            field: 'model_version',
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
        tableName: 'ai_analyses',
        timestamps: true,
        underscored: true,
        indexes: [
            {
                fields: ['test_failure_id'],
            },
            {
                fields: ['created_at'],
            },
        ],
    }
);

// Define associations
TestFailure.hasMany(AIAnalysis, {
    foreignKey: 'testFailureId',
    as: 'aiAnalyses',
});

AIAnalysis.belongsTo(TestFailure, {
    foreignKey: 'testFailureId',
    as: 'testFailure',
});

export default AIAnalysis;
