# syntax=docker/dockerfile:1
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy solution và project files
COPY ["ArecaHotel.sln", "./"]
COPY ["Areca/Areca.csproj", "Areca/"]
COPY ["Areca.Business/Areca.Business.csproj", "Areca.Business/"]
COPY ["Areca.Entities/Areca.Entities.csproj", "Areca.Entities/"]
COPY ["Areca.DataAccess/Areca.DataAccess.csproj", "Areca.DataAccess/"]

# Restore dependencies - cache NuGet packages giữa các lần build
RUN --mount=type=cache,target=/root/.nuget/packages \
    dotnet restore Areca/Areca.csproj

# Copy everything else
COPY . .

# Build và publish - cache NuGet packages ở đây luôn (dotnet publish có thể resolve lại)
RUN --mount=type=cache,target=/root/.nuget/packages \
    dotnet publish Areca/Areca.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build /app/publish .
RUN mkdir -p /app/wwwroot
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080
ENTRYPOINT ["dotnet", "Areca.dll"]