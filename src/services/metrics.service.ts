import api from "../utils/api";
import offlineStore from "../utils/offlineStore";

export type MetricRange = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface MetricsOverview {
  range: MetricRange;
  totalEvents: number;
  activeEvents: number;
  resolvedEvents: number;
  totalFeedbacks: number;
  positiveFeedbackPercent: number;
  averageResolutionTimeMs: number;
  averageResolutionTimeHuman: string;
  averageAvailabilityPercent: number;
  generatedAt: string;
}

export interface TopService {
  service: string;
  incidents: number;
  totalDowntimeMinutes: number;
  totalDowntimeHuman: string;
}

export interface TopServicesResponse {
  range: MetricRange;
  generatedAt: string;
  topImpactedServices: TopService[];
}

export interface UnavailableService {
  service: string;
  month: number;
  year: number;
  incidents: number;
  downtimeMinutes: number;
  uptimePercentage: number;
}

export interface UnavailableServicesResponse {
  range: MetricRange;
  month: number | null;
  year: number | null;
  generatedAt: string;
  totalUnavailable: number;
  averageDowntimeMinutes: number;
  servicesByMonth: UnavailableService[];
}

export interface LiveFeedback {
  eventCode: string;
  eventSummary: string;
  comment: string;
  rating: number | null;
  author: string;
  createdAt: string;
}

export interface LiveFeedbacksResponse {
  recentFeedbacks: LiveFeedback[];
}

export interface DashboardMetric {
  name: string;
  events: number;
  active: number;
  completed: number;
  critical: number;
}

export interface MonitoringToolsResponse {
  range: MetricRange;
  totalEvents: number;
  dashboards: DashboardMetric[];
}

export interface TimelineResponse {
  range: MetricRange;
  labels: string[];
  createdEvents: number[];
  resolvedEvents: number[];
}

class MetricsService {
  async getOverview(range: MetricRange): Promise<MetricsOverview> {
    try {
      const response = await api.get(`/metrics/overview?range=${range}`);
      return response.data;
    } catch (error) {
      console.log('API indisponível, usando dados offline para overview');
      return offlineStore.getMetricsOverview(range) as MetricsOverview;
    }
  }

  async getTopServices(range: MetricRange): Promise<TopServicesResponse> {
    try {
      const response = await api.get(`/metrics/top-services?range=${range}`);
      return response.data;
    } catch (error) {
      console.log('API indisponível, usando dados offline para top services');
      return offlineStore.getTopServices(range) as TopServicesResponse;
    }
  }

  async getUnavailableServices(range: MetricRange, month?: number, year?: number): Promise<UnavailableServicesResponse> {
    try {
      let url = `/metrics/unavailable-services?range=${range}`;
      if (month && year) {
        url += `&month=${month}&year=${year}`;
      }
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      console.log('API indisponível, usando dados offline para unavailable services');
      return offlineStore.getUnavailableServices(range) as UnavailableServicesResponse;
    }
  }

  async getLiveFeedbacks(limit: number = 5): Promise<LiveFeedbacksResponse> {
    try {
      const response = await api.get(`/metrics/live-feedbacks?limit=${limit}`);
      return response.data;
    } catch (error) {
      console.log('API indisponível, usando dados offline para live feedbacks');
      return offlineStore.getLiveFeedbacks(limit) as LiveFeedbacksResponse;
    }
  }

  async getMonitoringTools(range: MetricRange): Promise<MonitoringToolsResponse> {
    try {
      const response = await api.get(`/metrics/monitoring-tools?range=${range}`);
      return response.data;
    } catch (error) {
      console.log('API indisponível, usando dados offline para monitoring tools');
      return offlineStore.getMonitoringTools(range) as MonitoringToolsResponse;
    }
  }

  async getTimeline(range: MetricRange): Promise<TimelineResponse> {
    try {
      const response = await api.get(`/metrics/timeline?range=${range}`);
      return response.data;
    } catch (error) {
      console.log('API indisponível, usando dados offline para timeline');
      return offlineStore.getTimeline(range) as TimelineResponse;
    }
  }
}

export default new MetricsService();
