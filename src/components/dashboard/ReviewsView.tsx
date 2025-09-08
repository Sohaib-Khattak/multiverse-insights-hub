import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Star, StarHalf, TrendingUp, Users, Clock } from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

interface Review {
  id: string;
  clientName: string;
  projectName: string;
  rating: number;
  comment: string;
  date: string;
  status: "published" | "pending" | "archived";
}

const mockReviews: Review[] = [
  {
    id: "1",
    clientName: "John Smith",
    projectName: "Website Redesign",
    rating: 5,
    comment: "Excellent work! The team delivered beyond our expectations. The new website looks amazing and performs great.",
    date: "2024-01-15",
    status: "published"
  },
  {
    id: "2",
    clientName: "Sarah Johnson",
    projectName: "Mobile App Development",
    rating: 4.5,
    comment: "Great communication throughout the project. The app is user-friendly and meets all our requirements.",
    date: "2024-01-10",
    status: "published"
  },
  {
    id: "3",
    clientName: "Mike Wilson",
    projectName: "E-commerce Platform",
    rating: 4,
    comment: "Professional service and good quality work. Minor delays but overall satisfied with the outcome.",
    date: "2024-01-08",
    status: "published"
  },
  {
    id: "4",
    clientName: "Emily Davis",
    projectName: "Brand Identity",
    rating: 5,
    comment: "Amazing creativity and attention to detail. Our new brand identity perfectly represents our company.",
    date: "2024-01-05",
    status: "pending"
  },
  {
    id: "5",
    clientName: "David Brown",
    projectName: "SEO Optimization",
    rating: 4.5,
    comment: "Significant improvement in search rankings. The team knows their stuff and delivers results.",
    date: "2024-01-03",
    status: "published"
  }
];

const ReviewsView = () => {
  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
      );
    }

    if (hasHalfStar) {
      stars.push(
        <StarHalf key="half" className="h-4 w-4 fill-yellow-400 text-yellow-400" />
      );
    }

    const remainingStars = 5 - Math.ceil(rating);
    for (let i = 0; i < remainingStars; i++) {
      stars.push(
        <Star key={`empty-${i}`} className="h-4 w-4 text-gray-300" />
      );
    }

    return stars;
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      published: "bg-green-100 text-green-800 border-green-200",
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      archived: "bg-gray-100 text-gray-800 border-gray-200"
    };
    
    return (
      <Badge className={variants[status as keyof typeof variants] || variants.pending}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const avgRating = mockReviews.reduce((sum, review) => sum + review.rating, 0) / mockReviews.length;
  const publishedReviews = mockReviews.filter(r => r.status === "published");

  // Chart data
  const ratingDistribution = [
    { rating: "5 Stars", count: mockReviews.filter(r => r.rating === 5).length, fill: "hsl(var(--chart-1))" },
    { rating: "4-4.9 Stars", count: mockReviews.filter(r => r.rating >= 4 && r.rating < 5).length, fill: "hsl(var(--chart-2))" },
    { rating: "3-3.9 Stars", count: mockReviews.filter(r => r.rating >= 3 && r.rating < 4).length, fill: "hsl(var(--chart-3))" },
    { rating: "1-2.9 Stars", count: mockReviews.filter(r => r.rating < 3).length, fill: "hsl(var(--chart-4))" },
  ];

  const monthlyReviews = [
    { month: "Dec", reviews: 3 },
    { month: "Jan", reviews: 5 },
    { month: "Feb", reviews: 4 },
    { month: "Mar", reviews: 6 },
  ];

  const chartConfig = {
    reviews: { label: "Reviews", color: "hsl(var(--chart-1))" },
    rating: { label: "Rating", color: "hsl(var(--chart-2))" },
  };

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-2xl font-bold text-foreground">{avgRating.toFixed(1)}</CardTitle>
            <div className="flex justify-center gap-1 mt-1">
              {renderStars(avgRating)}
            </div>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-sm text-muted-foreground">Average Rating</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-2xl font-bold text-foreground">{mockReviews.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-sm text-muted-foreground">Total Reviews</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-2xl font-bold text-foreground">{publishedReviews.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-sm text-muted-foreground">Published Reviews</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-2xl font-bold text-foreground">98%</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <div className="flex items-center justify-center gap-1 text-green-600">
              <TrendingUp className="h-4 w-4" />
              <p className="text-sm text-muted-foreground">Satisfaction Rate</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">Rating Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={ratingDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="count"
                  >
                    {ratingDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">Monthly Reviews</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyReviews}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Bar dataKey="reviews" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Reviews List */}
      <Card className="bg-gradient-card border-border shadow-card">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground">Client Reviews</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {mockReviews.map((review) => (
              <div key={review.id} className="border-b border-border/50 pb-6 last:border-b-0">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {review.clientName.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-semibold text-foreground">{review.clientName}</h4>
                      <p className="text-sm text-muted-foreground">{review.projectName}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(review.status)}
                    <span className="text-sm text-muted-foreground">{review.date}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 mb-3">
                  {renderStars(review.rating)}
                  <span className="text-sm font-medium text-foreground">{review.rating}/5</span>
                </div>
                
                <p className="text-muted-foreground leading-relaxed">{review.comment}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ReviewsView;