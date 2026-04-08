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
  NgApexchartsModule,
} from 'ng-apexcharts';
import { ToastrService } from 'ngx-toastr';
import { PageBreadcrumbComponent } from '../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { AuthService } from '../../shared/services/auth.service';

interface ExporterDashboardSummary {
  totalLoans: number;
  acceptedLoans: number;
  pendingLoans: number;
}

interface CreatedLoansChartPoint {
  month: string;
  count: number;
}

interface ExporterDashboardResponse {
  summary: ExporterDashboardSummary;
  createdLoansChart: CreatedLoansChartPoint[];
}

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink, PageBreadcrumbComponent, NgApexchartsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly toaster = inject(ToastrService);

  isLoading = false;

  summary: ExporterDashboardSummary = {
    totalLoans: 0,
    acceptedLoans: 0,
    pendingLoans: 0,
  };

  public series: ApexAxisChartSeries = [
    {
      name: 'Created Loans',
      data: [0, 0, 0, 0, 0, 0],
    },
  ];

  public chart: ApexChart = {
    type: 'bar',
    height: 320,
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
      columnWidth: '42%',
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
      formatter: (value: number) => `${value} loans`,
    },
  };

  public colors: string[] = ['#0f766e'];

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.isLoading = true;

    this.authService
      .getExporterDashboard()
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (response: ExporterDashboardResponse) => {
          this.summary = response.summary ?? this.summary;
          this.updateChart(response.createdLoansChart ?? []);
        },
        error: () => {
          this.summary = {
            totalLoans: 0,
            acceptedLoans: 0,
            pendingLoans: 0,
          };
          this.updateChart([]);
          this.toaster.error('Unable to load exporter dashboard.');
        },
      });
  }

  private updateChart(points: CreatedLoansChartPoint[]): void {
    this.xaxis = {
      ...this.xaxis,
      categories: points.map((point) => point.month),
    };

    this.series = [
      {
        name: 'Created Loans',
        data: points.map((point) => point.count),
      },
    ];
  }

}
