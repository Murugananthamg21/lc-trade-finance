using System.Globalization;
using System.Linq.Expressions;

namespace digital_lc.Helpers;

public static class QueryExtensions
{
    #region And Filters
    public static IQueryable<T> ApplyFilters<T>(this IQueryable<T> query, Dictionary<string, string> filters)
    {
        if (filters == null || filters.Count == 0)
            return query;

        foreach (var (propertyPath, rawValue) in filters)
        {
            var parameter = Expression.Parameter(typeof(T), "x");
            Expression property = parameter;

            // Traverse nested properties
            foreach (var member in propertyPath.Split('.'))
            {
                property = Expression.PropertyOrField(property, member);
            }

            var propertyType = Nullable.GetUnderlyingType(property.Type) ?? property.Type;
            Expression predicateBody = null;

            try
            {
                if (propertyType == typeof(DateTime))
                {
                    predicateBody = BuildDatePredicate(property, rawValue, property.Type);
                }
                else if (propertyType == typeof(string))
                {
                    // Make string comparisons case-insensitive
                    var toLowerMethod = typeof(string).GetMethod("ToLower", Type.EmptyTypes)!;
                    var containsMethod = typeof(string).GetMethod("Contains", new[] { typeof(string) })!;

                    var loweredProperty = Expression.Call(property, toLowerMethod);
                    var loweredValue = Expression.Constant(rawValue.ToLowerInvariant(), typeof(string));

                    predicateBody = Expression.Call(loweredProperty, containsMethod, loweredValue);
                }
                else if (propertyType.IsEnum)
                {
                    if (!Enum.TryParse(propertyType, rawValue, true, out object? enumValue))
                    {
                        throw new InvalidOperationException($"Value '{rawValue}' is not valid for enum type '{propertyType.Name}'.");
                    }

                    var constant = Expression.Constant(enumValue, property.Type);
                    predicateBody = Expression.Equal(property, constant);
                }
                else
                {
                    var convertedValue = Convert.ChangeType(rawValue, propertyType, CultureInfo.InvariantCulture);
                    var constant = Expression.Constant(convertedValue, property.Type);
                    predicateBody = Expression.Equal(property, constant);
                }

                var lambda = Expression.Lambda<Func<T, bool>>(predicateBody, parameter);
                query = query.Where(lambda);
            }
            catch (Exception ex)
            {
                throw new InvalidOperationException($"Error applying filter on '{propertyPath}' with value '{rawValue}': {ex.Message}", ex);
            }
        }

        return query;
    }
    #endregion

    #region Filters Helper Method
    private static Expression BuildDatePredicate(Expression property, string rawValue, Type targetType)
    {
        if (!DateTime.TryParse(rawValue, CultureInfo.InvariantCulture, DateTimeStyles.None, out DateTime parsedDate))
        {
            throw new InvalidOperationException($"Invalid date format: {rawValue}");
        }

        if (rawValue.Length == 10) // Only date provided (yyyy-MM-dd)
        {
            var startOfDay = parsedDate.Date;
            var endOfDay = startOfDay.AddDays(1).AddTicks(-1);

            var startConstant = Expression.Constant(startOfDay, targetType);
            var endConstant = Expression.Constant(endOfDay, targetType);

            var greaterThanOrEqual = Expression.GreaterThanOrEqual(property, Expression.Convert(startConstant, property.Type));
            var lessThanOrEqual = Expression.LessThanOrEqual(property, Expression.Convert(endConstant, property.Type));

            return Expression.AndAlso(greaterThanOrEqual, lessThanOrEqual);
        }
        else
        {
            var exactDate = Expression.Constant(parsedDate, targetType);
            return Expression.Equal(property, Expression.Convert(exactDate, property.Type));
        }
    }

    #endregion

    #region Sorting
    public static IQueryable<T> ApplySorting<T>(this IQueryable<T> query, string sortBy, bool descending)
    {
        if (string.IsNullOrWhiteSpace(sortBy))
            return query;

        var entityType = typeof(T);
        var parameter = Expression.Parameter(entityType, "x");

        Expression property = parameter;
        foreach (var prop in sortBy.Split('.'))
        {
            property = Expression.PropertyOrField(property, prop);
        }

        var keySelector = Expression.Lambda(property, parameter);
        var methodName = descending ? "OrderByDescending" : "OrderBy";

        var method = typeof(Queryable).GetMethods()
            .First(m => m.Name == methodName && m.GetParameters().Length == 2)
            .MakeGenericMethod(typeof(T), property.Type);

        return (IQueryable<T>)method.Invoke(null, new object[] { query, keySelector });
    }
    #endregion

    #region Pagination
    public static IQueryable<T> ApplyPagination<T>(this IQueryable<T> query, int pageNumber, int pageSize)
    {
        if (pageNumber < 1) pageNumber = 1;
        if (pageSize < 1) pageSize = 10;

        var skip = (pageNumber - 1) * pageSize;
        return query.Skip(skip).Take(pageSize);
    }
    #endregion

    #region Or Filters
    public static IQueryable<T> ApplyOrFilters<T>(this IQueryable<T> query, Dictionary<string, List<string>> filters)
    {
        if (filters == null || filters.Count == 0)
            return query;

        var parameter = Expression.Parameter(typeof(T), "x");
        Expression combinedPredicate = null;

        foreach (var (propertyPath, values) in filters)
        {
            Expression property = parameter;

            // Traverse nested properties
            foreach (var member in propertyPath.Split('.'))
            {
                property = Expression.PropertyOrField(property, member);
            }

            var propertyType = Nullable.GetUnderlyingType(property.Type) ?? property.Type;
            Expression orPredicate = null;

            try
            {
                foreach (var rawValue in values)
                {
                    Expression predicateBody;

                    if (propertyType == typeof(DateTime))
                    {
                        predicateBody = BuildDatePredicate(property, rawValue, property.Type);
                    }
                    else if (propertyType == typeof(string))
                    {
                        var toLowerMethod = typeof(string).GetMethod("ToLower", Type.EmptyTypes)!;
                        var containsMethod = typeof(string).GetMethod("Contains", new[] { typeof(string) })!;

                        var loweredProperty = Expression.Call(property, toLowerMethod);
                        var loweredValue = Expression.Constant(rawValue.ToLowerInvariant(), typeof(string));

                        predicateBody = Expression.Call(loweredProperty, containsMethod, loweredValue);
                    }
                    else
                    {
                        var convertedValue = Convert.ChangeType(rawValue, propertyType, CultureInfo.InvariantCulture);
                        var constant = Expression.Constant(convertedValue, property.Type);
                        predicateBody = Expression.Equal(property, constant);
                    }

                    orPredicate = orPredicate == null
                        ? predicateBody
                        : Expression.OrElse(orPredicate, predicateBody);
                }

                combinedPredicate = combinedPredicate == null  ? orPredicate : Expression.AndAlso(combinedPredicate, orPredicate);
            }
            catch (Exception ex)
            {
                throw new InvalidOperationException($"Error applying filter on '{propertyPath}' with values '{string.Join(", ", values)}': {ex.Message}", ex);
            }
        }

        if (combinedPredicate != null)
        {
            var lambda = Expression.Lambda<Func<T, bool>>(combinedPredicate, parameter);
            query = query.Where(lambda);
        }

        return query;
    }
    #endregion

    #region Range Filters

    public static IQueryable<T> ApplyRangeFilters<T>(this IQueryable<T> query, Dictionary<string, BetweenList> filters)
    {
        if (filters == null || filters.Count == 0)
            return query;

        foreach (var (propertyPath, range) in filters)
        {
            var parameter = Expression.Parameter(typeof(T), "x");
            Expression property = parameter;

            // Navigate through nested properties like "User.CreatedAt"
            foreach (var member in propertyPath.Split('.'))
            {
                property = Expression.PropertyOrField(property, member);
            }

            var propertyType = Nullable.GetUnderlyingType(property.Type) ?? property.Type;
            bool isNullable = Nullable.GetUnderlyingType(property.Type) != null;

            object? from = ParseValue(range.From, propertyType);
            object? to = ParseValue(range.To, propertyType);

            Expression? predicate = null;

            // Handle DateTime or DateTime? property
            if (propertyType == typeof(DateTime))
            {
                if (isNullable)
                {
                    // Access .Value if nullable
                    property = Expression.Property(property, nameof(Nullable<DateTime>.Value));
                }

                // Access .Date to ignore time part
                property = Expression.Property(property, nameof(DateTime.Date));
            }

            if (from != null)
            {
                if (propertyType == typeof(DateTime))
                    from = ((DateTime)from).Date;

                var fromConstant = Expression.Constant(from, property.Type);
                var greaterThanOrEqual = Expression.GreaterThanOrEqual(property, fromConstant);
                predicate = greaterThanOrEqual;
            }

            if (to != null)
            {
                if (propertyType == typeof(DateTime))
                    to = ((DateTime)to).Date;

                var toConstant = Expression.Constant(to, property.Type);
                var lessThanOrEqual = Expression.LessThanOrEqual(property, toConstant);
                predicate = predicate != null
                    ? Expression.AndAlso(predicate, lessThanOrEqual)
                    : lessThanOrEqual;
            }

            if (predicate == null)
                continue;

            var lambda = Expression.Lambda<Func<T, bool>>(predicate, parameter);
            query = query.Where(lambda);
        }

        return query;
    }

    #endregion

    #region Between Filters helper
    private static object? ParseValue(string? value, Type targetType)
    {
        if (string.IsNullOrWhiteSpace(value))
            return null;

        try
        {
            if (targetType.IsEnum)
            {
                return Enum.Parse(targetType, value, ignoreCase: true);
            }

            if (targetType == typeof(Guid))
            {
                return Guid.Parse(value);
            }

            if (targetType == typeof(DateTime))
            {
                return DateTime.Parse(value, CultureInfo.InvariantCulture, DateTimeStyles.AssumeUniversal | DateTimeStyles.AdjustToUniversal);
            }

            return Convert.ChangeType(value, targetType, CultureInfo.InvariantCulture);
        }
        catch
        {
            return null;
        }
    }
    #endregion

    #region Query Parameters
    public static IQueryable<T> ApplyQueryParameters<T>(this IQueryable<T> query, QueryParameters parameters)
    {
        query = query.ApplySorting(parameters.SortBy, parameters.SortDescending);
        query = query.ApplyPagination(parameters.PageNumber, parameters.PageSize);

        return query;
    }
    #endregion
}
