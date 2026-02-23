export default class Project {
  constructor(projectId, projectName, projectOwnerId, startDate, endDate) {
    this.projectId = projectId;
    this.projectName = projectName;
    this.projectOwnerId = projectOwnerId;
    this.startDate = startDate; 
    this.endDate = endDate;     
  }
}