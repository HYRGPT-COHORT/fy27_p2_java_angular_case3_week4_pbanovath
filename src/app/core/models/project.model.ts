/** Payload sent to create/update a project via project-service. */
export interface ProjectRequest {
  projectName: string;
  projectOwner: number;
  startDate: string; // yyyy-MM-dd
  endDate: string; // yyyy-MM-dd
}

/** Shape returned by project-service for a project. */
export interface ProjectResponse {
  id: number;
  projectName: string;
  projectOwner: number;
  startDate: string;
  endDate: string;
}
