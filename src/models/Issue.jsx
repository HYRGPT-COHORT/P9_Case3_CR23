export default class Issue {
  constructor(
    id,
    assignee,
    createdBy,
    project,
    createdOn,
    lastUpdated,
    summary,
    description,
    priority,
    status,
    sprint,
    storyPoint,
    tags,
    type
  ) {
    this.id = id;                 
    this.assignee = assignee;    
    this.createdBy = createdBy;   
    this.project = project;       
    this.createdOn = createdOn;  
    this.lastUpdated = lastUpdated; 
    this.summary = summary;
    this.description = description;
    this.priority = priority;     
    this.status = status;         
    this.sprint = sprint;
    this.storyPoint = storyPoint;
    this.tags = tags;             
    this.type = type;            
  }
}