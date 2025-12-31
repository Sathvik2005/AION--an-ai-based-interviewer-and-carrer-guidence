# AI Talent Intelligence Platform - Advanced Features Architecture

## 1. Architecture Overview

The system follows a **Client-Side Service-Oriented Architecture (SOA)**, leveraging the browser's capabilities and external Serverless AI APIs (Gemini) to maintain a "Free & Open" constraint without heavy backend infrastructure.

### High-Level Diagram (Textual)

```mermaid
graph TD
    User[User Interface] -->|Uploads Resume| ResumeParser
    User -->|Takes Interview| InterviewEngine
    
    subgraph "Core Logic Layer (Client-Side Services)"
        ResumeParser[Resume Analyzer Service]
        InterviewEngine[Interview Engine Service]
        
        GapAnalysis[Gap Analysis Service]
        SkillGraph[Skill Graph Engine]
        RoadmapGen[Roadmap Generator Service]
    end
    
    subgraph "Data Layer"
        StaticGraphs[JSON Skill Graphs]
        Firebase[Firebase Firestore]
    end
    
    subgraph "AI Layer (Free Tier)"
        Gemini[Google Gemini API]
    end

    ResumeParser -->|Extracted Text| GapAnalysis
    InterviewEngine -->|Answers & Feedback| GapAnalysis
    
    GapAnalysis -->|Query| SkillGraph
    SkillGraph -->|Graph Structure| GapAnalysis
    
    GapAnalysis -->|Missing Skills| RoadmapGen
    SkillGraph -->|Dependencies| RoadmapGen
    
    GapAnalysis -->|Normalization Prompt| Gemini
    Gemini -->|Normalized Skills| GapAnalysis
    
    RoadmapGen -->|Personalized Plan| User
```

## 2. Data Models

### Skill Graph (JSON)
Represents the "Ground Truth" of career requirements.
- **Nodes**: Skills (Core, Supporting, Optional)
- **Edges**: Dependencies (Prerequisites)

### User Profile (Extended)
- **knownSkills**: List of validated skills.
- **skillGaps**: Identified weaknesses with priority.
- **activeRoadmap**: Current learning plan.

## 3. Research Justification & Novelty

### Why this is "Research-Grade"?

1.  **Dynamic Knowledge Graph Alignment**:
    - Unlike static roadmaps (e.g., roadmap.sh), this system dynamically prunes the graph based on the user's *proven* skills from resumes and interviews.
    - **Novelty**: Real-time intersection of "Static Career Graph" vs. "Dynamic User Evidence".

2.  **Explainable AI (XAI) in EdTech**:
    - Every recommendation includes a `reason` derived from the graph topology (e.g., "Required because it unlocks X").
    - This moves away from "Black Box" recommendations common in other platforms.

3.  **Feedback-Loop Learning**:
    - The system implements a closed-loop control system:
      `Assessment -> Gap Analysis -> Roadmap -> Re-Assessment`
    - This mimics "Adaptive Learning Systems" found in advanced pedagogical research.

4.  **Zero-Cost Scalability**:
    - By offloading NLP normalization to a generalized LLM (Gemini) and using static JSON for domain knowledge, the system achieves high accuracy with $0 operational cost.

## 4. Ethical Considerations
- **Bias Mitigation**: Skill extraction is normalized against a fixed list of standard skills, reducing bias from non-standard terminology in resumes.
- **Transparency**: Users can see exactly *why* a skill was recommended (Dependency vs. Core Requirement).
