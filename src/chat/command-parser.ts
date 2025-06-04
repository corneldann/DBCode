/**
 * Command Parser for Redshift Chat Participant
 * Handles parsing and extraction of commands and parameters from user input
 */

import { ChatCommand } from './interfaces';
import { NaturalLanguageProcessor } from './nlp-processor';

export class CommandParser {
    private nlpProcessor: NaturalLanguageProcessor;

    constructor() {
        this.nlpProcessor = new NaturalLanguageProcessor();
    }

    /**
     * Parse user command from chat input
     */
    parseCommand(prompt: string): ChatCommand {
        const lowerPrompt = prompt.toLowerCase();
        
        if (lowerPrompt.includes('help') || lowerPrompt.includes('?')) {
            return { action: 'help' };
        }
        
        if (lowerPrompt.includes('setup') || lowerPrompt.includes('install')) {
            return { action: 'setup' };
        }
        
        if (lowerPrompt.includes('clear') || lowerPrompt.includes('reset') || lowerPrompt.includes('forget')) {
            return { action: 'clear' };
        }
        
        if (lowerPrompt.includes('connect') || lowerPrompt.includes('test')) {
            // First try to extract parameters in the standard format (param=value)
            const standardParams: ChatCommand = { 
                action: 'test',
                host: this.extractParameter(prompt, 'host'),
                database: this.extractParameter(prompt, 'database'),
                tenantId: this.extractParameter(prompt, 'tenant'),
                clientId: this.extractParameter(prompt, 'client'),
                region: this.extractParameter(prompt, 'region'),
            };
            
            // Check if we have any connection parameters in standard format
            const hasStandardParams = !!(standardParams.host || standardParams.database || 
                                        standardParams.tenantId || standardParams.clientId ||
                                        standardParams.region);
            
            // If no standard parameters were found, try natural language extraction
            if (!hasStandardParams) {
                const nlpParams = this.nlpProcessor.extractConnectionFromNaturalLanguage(prompt);
                if (nlpParams) {
                    return {
                        action: 'test',
                        ...nlpParams,
                        nlpExtracted: true // Flag to indicate these were extracted from natural language
                    };
                }
            }
            
            return standardParams;
        }
        
        if (lowerPrompt.includes('query') || lowerPrompt.includes('select') || lowerPrompt.includes('sql')) {
            return {
                action: 'query',
                sql: this.nlpProcessor.extractSQL(prompt),
                host: this.extractParameter(prompt, 'host'),
                database: this.extractParameter(prompt, 'database'),
                tenantId: this.extractParameter(prompt, 'tenant'),
                clientId: this.extractParameter(prompt, 'client'),
                region: this.extractParameter(prompt, 'region'),
            };
        }
        
        if (lowerPrompt.includes('describe') || lowerPrompt.includes('schema') || lowerPrompt.includes('table')) {
            return {
                action: 'describe',
                schema: this.extractParameter(prompt, 'schema'),
                table: this.extractParameter(prompt, 'table'),
                host: this.extractParameter(prompt, 'host'),
                database: this.extractParameter(prompt, 'database'),
                tenantId: this.extractParameter(prompt, 'tenant'),
                clientId: this.extractParameter(prompt, 'client'),
                region: this.extractParameter(prompt, 'region'),
            };
        }
        
        return { action: 'general', prompt };
    }

    /**
     * Extract parameter value from prompt
     */
    private extractParameter(prompt: string, param: string): string | undefined {
        const patterns = [
            new RegExp(`${param}[\\s:=]+([\\w.-]+)`, 'i'),
            new RegExp(`--${param}[\\s=]+([\\w.-]+)`, 'i'),
            new RegExp(`-${param[0]}[\\s=]+([\\w.-]+)`, 'i'),
        ];
        
        for (const pattern of patterns) {
            const match = prompt.match(pattern);
            if (match) {
                return match[1];
            }
        }
        
        return undefined;
    }
}
