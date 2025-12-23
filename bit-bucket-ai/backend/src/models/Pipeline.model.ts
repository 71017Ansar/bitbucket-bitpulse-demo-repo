import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface PipelineAttributes {
    id: number;
    uuid: string;
    buildNumber: number;
    status: string;
    result: string | null;
    createdAt: Date;
    durationSeconds: number | null;
    workspace: string;
    repoSlug: string;
    branch: string | null;
    commitHash: string | null;
}

interface PipelineCreationAttributes extends Optional<PipelineAttributes, 'id' | 'result' | 'durationSeconds' | 'branch' | 'commitHash'> { }

class Pipeline extends Model<PipelineAttributes, PipelineCreationAttributes> implements PipelineAttributes {
    public id!: number;
    public uuid!: string;
    public buildNumber!: number;
    public status!: string;
    public result!: string | null;
    public createdAt!: Date;
    public durationSeconds!: number | null;
    public workspace!: string;
    public repoSlug!: string;
    public branch!: string | null;
    public commitHash!: string | null;

    public readonly updatedAt!: Date;
}

Pipeline.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        uuid: {
            type: DataTypes.STRING(255),
            allowNull: false,
            unique: true,
        },
        buildNumber: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'build_number',
        },
        status: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
        result: {
            type: DataTypes.STRING(50),
            allowNull: true,
        },
        createdAt: {
            type: DataTypes.DATE,
            allowNull: false,
            field: 'created_at',
        },
        durationSeconds: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'duration_seconds',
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
        branch: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        commitHash: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'commit_hash',
        },
    },
    {
        sequelize,
        tableName: 'pipelines',
        timestamps: true,
        underscored: true,
        indexes: [
            {
                fields: ['created_at'],
            },
            {
                fields: ['workspace', 'repo_slug'],
            },
            {
                fields: ['uuid'],
                unique: true,
            },
        ],
    }
);

export default Pipeline;
