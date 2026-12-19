// Code from the 29/11 lesson (Emil): Pizza and PizzaTopping classes.
Pizza emilsFavorite = new Pizza("Emil");
Pizza limesFavorite = new Pizza("Lime");
PizzaTopping bacon = new PizzaTopping("Bacon", 10.0f);

List<PizzaTopping> Toppings = new();

Pizza xyz = new("Emil");

emilsFavorite.AddTopping(bacon);
limesFavorite.CopyToppings(emilsFavorite);
limesFavorite.AddTopping(new PizzaTopping("Onions", 5.0f));

Console.WriteLine(emilsFavorite.GetCookNameAndToppingsCount() + " costs: " + emilsFavorite.GetTotalPrice());
Console.WriteLine(limesFavorite.GetCookNameAndToppingsCount() + " costs: " + limesFavorite.GetTotalPrice());

public class PizzaTopping
{
    private string _name;
    public float Price
    {
        get;
        private set;
    }
    
    public PizzaTopping(string name, float price)
    {
        _name = name;
        Price = price;
    }
}

public class Pizza
{
    private string _cookName;
    private float price;
    private List<PizzaTopping> Toppings = new List<PizzaTopping>();

    private bool isCooked = false;
    
    public Pizza(string cooksName)
    {
        _cookName = cooksName;
    }
    
    public Pizza(string cooksName, List<PizzaTopping> toppings)
    {
        _cookName = cooksName;
        Toppings = toppings;
    }
    
    public void ReplaceTopping(List<PizzaTopping> topping)
    {
        Toppings = new List<PizzaTopping>();
        foreach (PizzaTopping pizzaTopping in topping)
        {
            Toppings.Add(pizzaTopping);
        }
    }
    
    public void CopyToppings(Pizza source)
    {
        Toppings = new List<PizzaTopping>();
        foreach (PizzaTopping pizzaTopping in source.Toppings)
        {
            Toppings.Add(pizzaTopping);
        }
    }
    

    public void AddTopping(PizzaTopping topping)
    {
        Toppings.Add(topping);
    }

    public string GetCookName()
    {
        return _cookName;
    }
    
    public string GetCookNameAndToppingsCount()
    {
        return _cookName + " " + Toppings.Count;
    }
    
    public float GetTotalPrice()
    {
        float totalPrice = price;

        foreach (PizzaTopping pizzaTopping in Toppings)
        {
            totalPrice += pizzaTopping.Price;
        }
        
        return totalPrice;
    }
}
