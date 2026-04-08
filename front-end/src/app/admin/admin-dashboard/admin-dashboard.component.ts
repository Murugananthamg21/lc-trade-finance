import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexFill,
  ApexGrid,
  ApexPlotOptions,
  ApexStroke,
  ApexTooltip,
  ApexXAxis,
  ApexYAxis,
  ApexLegend,
  NgApexchartsModule,
} from 'ng-apexcharts';
import { ToastrService } from 'ngx-toastr';
import { PageBreadcrumbComponent } from '../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { AuthService } from '../../shared/services/auth.service';

interface AdminDashboardSummary {
  totalExporters: number;
  totalFinanciers: number;
  totalAcceptedLoans: number;
}

interface AdminOverviewChartPoint {
  month: string;
  exporters: number;
  financiers: number;
  acceptedLoans: number;
}

interface AdminDashboardResponse {
  summary: AdminDashboardSummary;
  adminOverviewChart: AdminOverviewChartPoint[];
}

@Component({
  selector: 'app-admin-dashboard',
  imports: [CommonModule, RouterLink, PageBreadcrumbComponent, NgApexchartsModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css',
})
export class AdminDashboardComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly toaster = inject(ToastrService);

  isLoading = false;

  summary: AdminDashboardSummary = {
    totalExporters: 0,
    totalFinanciers: 0,
    totalAcceptedLoans: 0,
  };

  public series: ApexAxisChartSeries = [
    { name: 'Exporters', data: [0, 0, 0, 0, 0, 0] },
    { name: 'Financiers', data: [0, 0, 0, 0, 0, 0] },
    { name: 'Accepted Loans', data: [0, 0, 0, 0, 0, 0] },
  ];

  public chart: ApexChart = {
    type: 'bar',
    height: 340,
    stacked: false,
    fontFamily: 'Outfit, sans-serif',
    toolbar: { show: false },
  };

  public xaxis: ApexXAxis = {
    categories: [],
    axisBorder: { show: false },
    axisTicks: { show: false },
    labels: {
      style: {
        colors: '#6b7280',
        fontSize: '12px',
      },
    },
  };

  public yaxis: ApexYAxis = {
    min: 0,
    forceNiceScale: true,
    labels: {
      style: {
        colors: ['#6b7280'],
        fontSize: '12px',
      },
      formatter: (value: number) => `${Math.round(value)}`,
    },
  };

  public plotOptions: ApexPlotOptions = {
    bar: {
      horizontal: false,
      columnWidth: '48%',
      borderRadius: 8,
      borderRadiusApplication: 'end',
    },
  };

  public dataLabels: ApexDataLabels = {
    enabled: false,
  };

  public stroke: ApexStroke = {
    show: true,
    width: 0,
  };

  public grid: ApexGrid = {
    borderColor: '#e5e7eb',
    strokeDashArray: 4,
    yaxis: {
      lines: { show: true },
    },
  };

  public fill: ApexFill = {
    opacity: 1,
  };

  public tooltip: ApexTooltip = {
    y: {
      formatter: (value: number) => `${value}`,
    },
  };

  public legend: ApexLegend = {
    show: true,
    position: 'top',
    horizontalAlign: 'left',
    fontFamily: 'Outfit',
  };

  public colors: string[] = ['#f97316', '#2563eb', '#16a34a'];

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.isLoading = true;

    this.authService
      .getAdminDashboard()
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (response: AdminDashboardResponse) => {
          this.summary = response.summary ?? this.summary;
          this.updateChart(response.adminOverviewChart ?? []);
        },
        error: () => {
          this.summary = {
            totalExporters: 0,
            totalFinanciers: 0,
            totalAcceptedLoans: 0,
          };
          this.updateChart([]);
          this.toaster.error('Unable to load admin dashboard.');
        },
      });
  }

  private updateChart(points: AdminOverviewChartPoint[]): void {
    this.xaxis = {
      ...this.xaxis,
      categories: points.map((point) => point.month),
    };

    this.series = [
      {
        name: 'Exporters',
        data: points.map((point) => point.exporters),
      },
      {
        name: 'Financiers',
        data: points.map((point) => point.financiers),
      },
      {
        name: 'Accepted Loans',
        data: points.map((point) => point.acceptedLoans),
      },
    ];
  }

}
