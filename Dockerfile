FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY IntransitiveGame.csproj ./
RUN dotnet restore IntransitiveGame.csproj
COPY . ./
RUN dotnet publish IntransitiveGame.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
COPY --from=build /app/publish ./
RUN rm -f global.json appsettings.Development.json *.pdb
ENV ASPNETCORE_ENVIRONMENT=Production
EXPOSE 10000
ENTRYPOINT ["sh", "-c", "unset ASPNETCORE_HTTP_PORTS; export ASPNETCORE_URLS=http://+:${PORT:-10000}; exec dotnet IntransitiveGame.dll"]
