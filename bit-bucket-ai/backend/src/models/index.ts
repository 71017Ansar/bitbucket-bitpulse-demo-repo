// Central export for all models
import Pipeline from './Pipeline.model';
import TestFailure from './TestFailure.model';
import AIAnalysis from './AIAnalysis.model';
import PipelineMetric from './PipelineMetric.model';

// Export models
export { Pipeline, TestFailure, AIAnalysis, PipelineMetric };

// Export a function to sync all models
export const syncAllModels = async (force: boolean = false): Promise<void> => {
    await Pipeline.sync({ force });
    await TestFailure.sync({ force });
    await AIAnalysis.sync({ force });
    await PipelineMetric.sync({ force });
};

export default {
    Pipeline,
    TestFailure,
    AIAnalysis,
    PipelineMetric,
    syncAllModels,
};
